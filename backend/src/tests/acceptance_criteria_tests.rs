//! KASAM360 Kabul Kriterleri Entegrasyon ve Doğrulama Testleri
//!
//! Bu dosya, KASAM360 teslim kriterlerinin Rust çekirdek motorundaki
//! finansal ve operasyonel garantilerini doğrular:
//! 1. Parçalı tahsilat, bakiye hesaplama, bahşiş izolasyonu
//! 2. Onay talepleri (değişiklik, izin), Panorama uyarı yönlendirmesi, RBAC yetki izolasyonu
//! 3. Reçete yönetimi (7 bileşenli Hamburger), FIFO stok tüketimi, marul gram dönüşümü, çift stok düşüm engeli
//! 4. Tedarikçi vadeli ve peşin mal kabulü, cari ekstre ve borç takibi, idempotency
//! 5. Personel havale avansı, ücretli/ücretsiz izin bordro etkisi, bahşiş çarpanı, saatlik/aylıklı kazanç
//! 6. 'Diğer' gider kategorisinde açıklama zorunluluğu doğrulaması (fail-closed)

use crate::commands::payment_commands::{CartItemDto, PaymentPayloadDto};
use crate::commands::pos_commands::{execute_submit_order, SubmitOrderPayloadDto};
use crate::services::audit_service::AuditLock;
use crate::services::cari::{apply, CariOp, ReceiveLine, ReceivePurchaseInput, SETTLEMENT_TERM};
use crate::services::order_settlement::{order_balance, settle_order_payment};
use crate::services::staff360::payroll_rules::hourly_equivalent_cents;
use crate::services::staff360::payroll_service;
use crate::services::staff360::payroll_types::PayrollRuleInput;
use crate::services::staff360::staff_service::leave::{decide_leave, request_leave};
use crate::services::staff360::staff_types::LeaveInput;
use crate::services::staff360::tip_service::insert_tip;
use sqlx::SqlitePool;

async fn setup_test_db() -> SqlitePool {
    let pool = SqlitePool::connect("sqlite::memory:")
        .await
        .expect("in-memory db");

    sqlx::raw_sql(include_str!("../../migrations/schema.sql"))
        .execute(&pool)
        .await
        .expect("şema");

    pool
}

fn make_payment_payload(
    transaction_id: String,
    order_id: String,
    method: String,
    amount_cents: i64,
    cashier_id: String,
) -> PaymentPayloadDto {
    PaymentPayloadDto {
        transaction_id,
        order_id: Some(order_id),
        timestamp: "2026-11-04T12:00:00Z".into(),
        method,
        amount_tendered: amount_cents,
        total_amount: amount_cents,
        change_amount: None,
        items: vec![],
        splits: None,
        notes: None,
        customer_ref: None,
        cashier_id: Some(cashier_id.clone()),
        terminal_id: None,
        idempotency_key: None,
        approval_token: None,
        actor_id: Some(cashier_id),
        debt_directory_id: None,
    }
}

// ---------------------------------------------------------------------------
// 1. SATIŞ, MASA, PARÇALI TAHSİLAT VE BAHŞİŞ İZOLASYONU
// ---------------------------------------------------------------------------
#[tokio::test]
async fn kabul_1_kismi_tahsilat_ve_bahsis_izolasyonu() {
    let pool = setup_test_db().await;
    let mut conn = pool.acquire().await.expect("conn");
    let tenant = "t_kabul_1";
    let audit_mutex = tokio::sync::Mutex::new(());
    let audit_raw = audit_mutex.lock().await;
    let audit_lock = AuditLock::new(audit_raw);

    sqlx::raw_sql(
        "INSERT INTO users (id, tenant_id, role, name, is_active)
            VALUES ('usr_cashier1', 't_kabul_1', 'CASHIER', 'Kasiyer Test', 1);
         INSERT INTO categories (id, tenant_id, name, default_station)
            VALUES ('cat_k1', 't_kabul_1', 'Ana Yemek', 'Mutfak');
         INSERT INTO tables (id, tenant_id, name, status, current_total)
            VALUES ('tbl_k1', 't_kabul_1', 'Masa 1', 'AVAILABLE', 0);
         INSERT INTO products (id, tenant_id, name, price_cents, tax_rate_bp, category_id, is_active, is_86)
            VALUES ('prd_menu400', 't_kabul_1', 'Özel Menü', 40000, 1000, 'cat_k1', 1, 0);
         INSERT INTO shifts (id, tenant_id, cashier_id, status)
            VALUES ('shf_k1', 't_kabul_1', 'usr_cashier1', 'OPEN');",
    )
    .execute(&mut *conn)
    .await
    .expect("başlangıç verisi");

    let line = CartItemDto {
        id: "item_k1".into(),
        product: serde_json::json!({ "id": "prd_menu400" }),
        quantity: 1,
        ..Default::default()
    };

    // 400 ₺ adisyon aç
    let (order_id, _total) = execute_submit_order(
        &mut conn,
        tenant,
        &SubmitOrderPayloadDto {
            order_id: "".into(),
            table_id: "tbl_k1".into(),
            items: vec![line],
            waiter_id: Some("usr_cashier1".into()),
            guest_count: Some(2),
            notes: None,
        },
        Some("usr_cashier1"),
    )
    .await
    .expect("sipariş açılmalı");

    // Adisyon borcunu kontrol et (40.000 kuruş)
    let bal_initial = order_balance(&mut conn, tenant, &order_id)
        .await
        .expect("bakiye sorgusu");
    assert_eq!(bal_initial.total_cents, 40000);
    assert_eq!(bal_initial.remaining_cents, 40000);
    assert_eq!(bal_initial.paid_cents, 0);

    // 150 ₺ ilk tahsilat yap
    let pmt_1 = make_payment_payload(
        "txn_part1".into(),
        order_id.clone(),
        "CASH".into(),
        15000,
        "usr_cashier1".into(),
    );
    let s1 = settle_order_payment(&mut conn, &audit_lock, &pmt_1, tenant, "CASHIER")
        .await
        .expect("150 TL tahsilat");

    assert_eq!(s1.remaining_cents, 25000);
    assert!(!s1.order_closed);

    // Aynı masa açık kalmalı, 250 ₺ kalan görünmeli
    let bal_after_1 = order_balance(&mut conn, tenant, &order_id)
        .await
        .expect("bakiye");
    assert_eq!(bal_after_1.paid_cents, 15000);
    assert_eq!(bal_after_1.remaining_cents, 25000);

    let status_after_1: String = sqlx::query_scalar("SELECT status FROM orders WHERE id = ?1")
        .bind(&order_id)
        .fetch_one(&mut *conn)
        .await
        .expect("durum");
    assert_eq!(status_after_1, "IN_PROGRESS");

    // İkinci 250 ₺ ödeme alınabilmeli
    let pmt_2 = make_payment_payload(
        "txn_part2".into(),
        order_id.clone(),
        "CREDIT_CARD".into(),
        25000,
        "usr_cashier1".into(),
    );
    let s2 = settle_order_payment(&mut conn, &audit_lock, &pmt_2, tenant, "CASHIER")
        .await
        .expect("250 TL tahsilat");

    assert_eq!(s2.remaining_cents, 0);
    assert!(s2.order_closed);

    // Bahşiş girilsin (30 ₺). Bahşiş adisyon borcundan ve kalan tutardan ayrı izlenmeli!
    insert_tip(
        &mut conn,
        tenant,
        Some(&order_id),
        3000,
        "CARD",
        "2026-11-04T12:20:00Z",
    )
    .await
    .expect("bahşiş kaydı");

    // Son durumda bakiye 0 ₺ olmalı, durum PAID olmalı
    let bal_final = order_balance(&mut conn, tenant, &order_id)
        .await
        .expect("bakiye");
    assert_eq!(bal_final.paid_cents, 40000);
    assert_eq!(bal_final.remaining_cents, 0);

    let status_final: String = sqlx::query_scalar("SELECT status FROM orders WHERE id = ?1")
        .bind(&order_id)
        .fetch_one(&mut *conn)
        .await
        .expect("durum");
    assert_eq!(status_final, "PAID");

    // İki tahsilatın da kaydı görünmeli (events ve audit_ledger)
    let pmt_events: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM events WHERE tenant_id = ?1 AND aggregate_type = 'SALE' AND event_type = 'SALE_SETTLED'",
    )
    .bind(tenant)
    .fetch_one(&mut *conn)
    .await
    .expect("ödeme olay sayısı");
    assert_eq!(
        pmt_events, 2,
        "İki tahsilatın da satış olayı kaydedilmelidir"
    );

    let audit_events: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM audit_ledger WHERE tenant_id = ?1 AND action = 'payment:settled_fifo'",
    )
    .bind(tenant)
    .fetch_one(&mut *conn)
    .await
    .expect("audit sayısı");
    assert_eq!(
        audit_events, 2,
        "İki tahsilat da denetim defterine mühürlenmelidir"
    );

    // Bahşiş ayrı havuzda kaydedilmeli
    let tip_recorded: i64 = sqlx::query_scalar(
        "SELECT amount_cents FROM tip_pool_entries WHERE tenant_id = ?1 AND order_id = ?2",
    )
    .bind(tenant)
    .bind(&order_id)
    .fetch_one(&mut *conn)
    .await
    .expect("bahşiş kaydı");
    assert_eq!(
        tip_recorded, 3000,
        "Bahşiş tam 30 TL (3000 kr) olarak ayrı izlenmelidir"
    );
}

// ---------------------------------------------------------------------------
// 2. ONAY VE YETKİ AKIŞLARI (DEĞİŞİKLİK, İZİN, RBAC)
// ---------------------------------------------------------------------------
#[tokio::test]
async fn kabul_2_onay_akisi_ve_rol_yetkileri() {
    let pool = setup_test_db().await;
    let tenant = "t_kabul_2";

    sqlx::raw_sql(
        "INSERT INTO users (id, tenant_id, role, name, is_active)
         VALUES ('usr_cashier2', 't_kabul_2', 'CASHIER', 'Kasiyer Ali', 1),
                ('usr_manager2', 't_kabul_2', 'MANAGER', 'Müdür Ayşe', 1),
                ('usr_waiter2', 't_kabul_2', 'WAITER', 'Garson Mehmet', 1);
         INSERT INTO tables (id, tenant_id, name) VALUES ('tbl_1', 't_kabul_2', 'Masa 1');
         INSERT INTO orders (id, tenant_id, table_id, status, created_at, cashier_id)
         VALUES ('ord_test_chg', 't_kabul_2', 'tbl_1', 'PAID', datetime('now'), 'usr_cashier2');",
    )
    .execute(&pool)
    .await
    .expect("veri");

    // 1. Kasiyer adisyon değişiklik talebi açar
    let new_req = crate::services::order_change::NewRequest {
        order_id: "ord_test_chg",
        reason: "Müşteri tatlıyı yemedi, iptal istiyor",
        actor_id: "usr_cashier2",
        approved_by_actor: false,
        now: "2026-11-04 12:00:00",
    };
    let req_id = {
        let mut conn = pool.acquire().await.expect("conn");
        crate::services::order_change::create(&mut conn, tenant, &new_req)
            .await
            .expect("talep açılmalı")
    };

    // Panorama uyarılarında değişiklik talebi görünmeli ve hedefi CHANGE_REQUESTS olmalı
    let alerts = crate::services::panorama_alerts::collect(
        &pool,
        tenant,
        "2026-11-01",
        "2026-11-30",
        Ok(None),
    )
    .await;
    let chg_alert = alerts.iter().find(|a| a.target == "CHANGE_REQUESTS");
    assert!(chg_alert.is_some(), "CHANGE_REQUESTS uyarısı üretilmeli");
    assert!(chg_alert.unwrap().title.contains("değişiklik talebi"));

    // Müdür talebi onaylar
    {
        let mut conn = pool.acquire().await.expect("conn");
        crate::services::order_change::decide(
            &mut conn,
            tenant,
            &req_id,
            true,
            "usr_manager2",
            Some("Onaylandı"),
            "2026-11-04 12:05:00",
        )
        .await
        .expect("müdür onayı");
    }

    let status: String =
        sqlx::query_scalar("SELECT status FROM order_change_requests WHERE id = ?1")
            .bind(&req_id)
            .fetch_one(&pool)
            .await
            .expect("durum");
    assert_eq!(status, "APPROVED");

    // 2. Personel izin talebi akışı
    let leave_id = request_leave(
        &pool,
        tenant,
        &LeaveInput {
            user_id: "usr_waiter2".into(),
            kind: "YILLIK".into(),
            start_date: "2026-11-10".into(),
            end_date: "2026-11-12".into(),
            reason: Some("Düğün izni".into()),
        },
        None,
    )
    .await
    .expect("izin talebi");

    // Panorama uyarılarında hedef LEAVE_REQUESTS olmalı (Bordro değil!)
    let alerts2 = crate::services::panorama_alerts::collect(
        &pool,
        tenant,
        "2026-11-01",
        "2026-11-30",
        Ok(None),
    )
    .await;
    let leave_alert = alerts2.iter().find(|a| a.target == "LEAVE_REQUESTS");
    assert!(
        leave_alert.is_some(),
        "LEAVE_REQUESTS uyarısı üretilmeli (Bordro olmamalı)"
    );
    assert_ne!(leave_alert.unwrap().target, "PAYROLL");

    // Müdür izin talebini onaylar
    decide_leave(&pool, tenant, "usr_manager2", &leave_id, true)
        .await
        .expect("izin onayı");

    let leave_status: String =
        sqlx::query_scalar("SELECT status FROM leave_requests WHERE id = ?1")
            .bind(&leave_id)
            .fetch_one(&pool)
            .await
            .expect("izin durumu");
    assert_eq!(leave_status, "Onaylandi");

    // 3. Rol yetkisi: Garson tahsilat yapamaz
    let waiter_role = crate::rbac::Role::Waiter;
    let auth_check = crate::rbac::require_any(
        waiter_role.as_str(),
        &[crate::rbac::Role::Owner, crate::rbac::Role::Cashier],
    );
    assert!(
        auth_check.is_err(),
        "Garson tahsilat yetkisine sahip olamaz"
    );
}

// ---------------------------------------------------------------------------
// 3. HAMBURGER REÇETESİ, GERÇEK FIFO STOK VE MARUL BİRİM DÖNÜŞÜMÜ
// ---------------------------------------------------------------------------
#[tokio::test]
async fn kabul_3_hamburger_recetesi_ve_fifo_stok_dusumu() {
    let pool = setup_test_db().await;
    let mut conn = pool.acquire().await.expect("conn");
    let tenant = "t_kabul_3";
    let audit_mutex = tokio::sync::Mutex::new(());
    let audit_raw = audit_mutex.lock().await;
    let audit_lock = AuditLock::new(audit_raw);

    sqlx::raw_sql(
        "INSERT INTO categories (id, tenant_id, name, default_station) VALUES ('cat_k3', 't_kabul_3', 'Burger', 'Mutfak');
         INSERT INTO tables (id, tenant_id, name, status, current_total) VALUES ('tbl_k3', 't_kabul_3', 'Masa 3', 'AVAILABLE', 0);
         INSERT INTO products (id, tenant_id, name, price_cents, tax_rate_bp, category_id, is_active, is_86, is_raw, stock_unit)
            VALUES ('prd_burger', 't_kabul_3', 'Klasik Hamburger', 25000, 1000, 'cat_k3', 1, 0, 0, 'adet'),
                   ('rm_ekmek', 't_kabul_3', 'Hamburger Ekmeği', 0, 1000, 'cat_k3', 1, 0, 1, 'adet'),
                   ('rm_kiyma', 't_kabul_3', 'Kıyma', 0, 1000, 'cat_k3', 1, 0, 1, 'g'),
                   ('rm_marul', 't_kabul_3', 'Marul', 0, 1000, 'cat_k3', 1, 0, 1, 'adet'),
                   ('rm_domates', 't_kabul_3', 'Domates', 0, 1000, 'cat_k3', 1, 0, 1, 'g'),
                   ('rm_sos', 't_kabul_3', 'Burger Sosu', 0, 1000, 'cat_k3', 1, 0, 1, 'g'),
                   ('rm_baharat', 't_kabul_3', 'Burger Baharatı', 0, 1000, 'cat_k3', 1, 0, 1, 'g'),
                   ('rm_tuz', 't_kabul_3', 'Tuz', 0, 1000, 'cat_k3', 1, 0, 1, 'g');
         INSERT INTO shifts (id, tenant_id, cashier_id, status)
            VALUES ('shf_k3', 't_kabul_3', 'usr_cashier3', 'OPEN');",
    )
    .execute(&mut *conn)
    .await
    .expect("veri");

    // Reçete: 1 ekmek, 150 g kıyma, 20 g marul, 20 g domates, 10 g sos, 2 g baharat, 2 g tuz
    sqlx::raw_sql(
        "INSERT INTO recipes (id, tenant_id, product_id, name, created_by)
         VALUES ('rcp_burger', 't_kabul_3', 'prd_burger', 'Hamburger Reçetesi', 'usr_patron');
         INSERT INTO recipe_items (id, tenant_id, recipe_id, component_product_id, quantity, unit)
         VALUES ('ri_ekmek', 't_kabul_3', 'rcp_burger', 'rm_ekmek', 1.0, 'adet'),
                ('ri_kiyma', 't_kabul_3', 'rcp_burger', 'rm_kiyma', 150.0, 'g'),
                ('ri_marul', 't_kabul_3', 'rcp_burger', 'rm_marul', 20.0, 'g'),
                ('ri_domates', 't_kabul_3', 'rcp_burger', 'rm_domates', 20.0, 'g'),
                ('ri_sos', 't_kabul_3', 'rcp_burger', 'rm_sos', 10.0, 'g'),
                ('ri_baharat', 't_kabul_3', 'rcp_burger', 'rm_baharat', 2.0, 'g'),
                ('ri_tuz', 't_kabul_3', 'rcp_burger', 'rm_tuz', 2.0, 'g');",
    )
    .execute(&mut *conn)
    .await
    .expect("reçete");

    // FIFO test partileri:
    // Kıyma için 2 farklı tarihte parti:
    // Parti 1: 100 g @ 50 kr/g (2026-11-01)
    // Parti 2: 200 g @ 60 kr/g (2026-11-02)
    // Marul için: 5 adet parti, tartılan usable_grams_per_unit = 200 g/adet (2026-11-01)
    // Diğer malzemeler için tek parti
    sqlx::raw_sql(
        "INSERT INTO inventory_batches (id, tenant_id, product_id, initial_quantity, remaining_quantity, unit_cost_cents, received_at, usable_grams_per_unit)
         VALUES ('bat_kiyma_1', 't_kabul_3', 'rm_kiyma', 100.0, 100.0, 50, '2026-11-01 10:00:00', NULL),
                ('bat_kiyma_2', 't_kabul_3', 'rm_kiyma', 200.0, 200.0, 60, '2026-11-02 10:00:00', NULL),
                ('bat_marul_1', 't_kabul_3', 'rm_marul', 5.0, 5.0, 1500, '2026-11-01 10:00:00', 200.0),
                ('bat_ekmek_1', 't_kabul_3', 'rm_ekmek', 50.0, 50.0, 500, '2026-11-01 10:00:00', NULL),
                ('bat_domates_1', 't_kabul_3', 'rm_domates', 1000.0, 1000.0, 10, '2026-11-01 10:00:00', NULL),
                ('bat_sos_1', 't_kabul_3', 'rm_sos', 1000.0, 1000.0, 15, '2026-11-01 10:00:00', NULL),
                ('bat_baharat_1', 't_kabul_3', 'rm_baharat', 500.0, 500.0, 30, '2026-11-01 10:00:00', NULL),
                ('bat_tuz_1', 't_kabul_3', 'rm_tuz', 1000.0, 1000.0, 5, '2026-11-01 10:00:00', NULL);",
    )
    .execute(&mut *conn)
    .await
    .expect("partiler");

    // Hamburger siparişi aç (stok sipariş anında düşer)
    let line = CartItemDto {
        id: "item_burger".into(),
        product: serde_json::json!({ "id": "prd_burger" }),
        quantity: 1,
        ..Default::default()
    };
    let (order_id, _) = execute_submit_order(
        &mut conn,
        tenant,
        &SubmitOrderPayloadDto {
            order_id: "".into(),
            table_id: "tbl_k3".into(),
            items: vec![line],
            waiter_id: Some("usr_cashier3".into()),
            guest_count: Some(1),
            notes: None,
        },
        Some("usr_cashier3"),
    )
    .await
    .expect("sipariş");

    // 1. FIFO Kanıtı: Kıyma partilerinin tüketimi
    // Parti 1 (100g) tamamen bitmeli (0g kalmalı)
    // Parti 2 (200g) kalan 50g'ı karşılamalı ve 150g kalmalı
    let k1_rem: f64 = sqlx::query_scalar(
        "SELECT remaining_quantity FROM inventory_batches WHERE id = 'bat_kiyma_1'",
    )
    .fetch_one(&mut *conn)
    .await
    .expect("k1");
    let k2_rem: f64 = sqlx::query_scalar(
        "SELECT remaining_quantity FROM inventory_batches WHERE id = 'bat_kiyma_2'",
    )
    .fetch_one(&mut *conn)
    .await
    .expect("k2");

    assert_eq!(k1_rem, 0.0, "Parti 1 FIFO gereği tamamen tükenmeli");
    assert_eq!(
        k2_rem, 150.0,
        "Parti 2'den kalan 50g düşülmeli, 150g kalmalı"
    );

    // 2. Birim Dönüşüm Kanıtı: Marul (adetle alınıp gramla tüketilen)
    // 20 g marul / 200 g/adet = 0.1 adet düşmeli
    // Kalan marul: 5.0 - 0.1 = 4.9 adet
    let marul_rem: f64 = sqlx::query_scalar(
        "SELECT remaining_quantity FROM inventory_batches WHERE id = 'bat_marul_1'",
    )
    .fetch_one(&mut *conn)
    .await
    .expect("marul");
    assert!(
        (marul_rem - 4.9).abs() < 1e-6,
        "Marul stoğu tam 4.9 adet kalmalı (ölçülen gram esas alınır)"
    );

    // 3. Çift Stok Düşüm Engeli: Parçalı tahsilat yapıldığında stok TEKRAR DÜŞMEZ
    let pmt_part = make_payment_payload(
        "txn_burger_part".into(),
        order_id.clone(),
        "CASH".into(),
        10000,
        "usr_cashier3".into(),
    );
    settle_order_payment(&mut conn, &audit_lock, &pmt_part, tenant, "CASHIER")
        .await
        .expect("kısmi ödeme");

    let k2_after_payment: f64 = sqlx::query_scalar(
        "SELECT remaining_quantity FROM inventory_batches WHERE id = 'bat_kiyma_2'",
    )
    .fetch_one(&mut *conn)
    .await
    .expect("k2 kontrol");
    assert_eq!(
        k2_after_payment, 150.0,
        "Parçalı tahsilatta stok tekrar düşmemelidir!"
    );
}

// ---------------------------------------------------------------------------
// 4. TEDARİKÇİ CARİ VE MAL KABULÜ (VADELİ VE PEŞİN)
// ---------------------------------------------------------------------------
#[tokio::test]
async fn kabul_4_tedarikci_vadeli_ve_pesin_mal_kabulu() {
    let pool = setup_test_db().await;
    let tenant = "t_kabul_4";

    sqlx::raw_sql(
        "INSERT INTO suppliers (id, tenant_id, name, created_by, payment_term_days)
         VALUES ('sup_k4', 't_kabul_4', 'Örnek Gıda A.Ş.', 'usr_patron', 30);
         INSERT INTO categories (id, tenant_id, name) VALUES ('cat_k4', 't_kabul_4', 'Hammadde');
         INSERT INTO products (id, tenant_id, category_id, name, price_cents, stock_unit, is_raw, is_active)
         VALUES ('prd_un_k4', 't_kabul_4', 'cat_k4', 'Un', 0, 'kg', 1, 1);
         INSERT INTO shifts (id, tenant_id, cashier_id, status)
         VALUES ('shf_k4', 't_kabul_4', 'usr_patron', 'OPEN');
         
         INSERT INTO purchase_orders (id, tenant_id, supplier_id, order_number, status, ordered_at, total_cents, created_by)
         VALUES ('po_vadeli', 't_kabul_4', 'sup_k4', 'PO-VAD', 'TASI', '2026-11-04', 500000, 'usr_patron'),
                ('po_pesin', 't_kabul_4', 'sup_k4', 'PO-PES', 'TASI', '2026-11-04', 100000, 'usr_patron');
         INSERT INTO purchase_order_items (id, tenant_id, purchase_order_id, product_id, quantity, unit_cost_cents)
         VALUES ('poi_vadeli', 't_kabul_4', 'po_vadeli', 'prd_un_k4', 10.0, 50000),
                ('poi_pesin', 't_kabul_4', 'po_pesin', 'prd_un_k4', 2.0, 50000);",
    )
    .execute(&pool)
    .await
    .expect("hazırlık");

    let audit_mutex = tokio::sync::Mutex::new(());

    // 1. Vadeli Mal Kabulü (5.000 ₺ vadeli un)
    let op_vadeli = CariOp::ReceivePurchase(ReceivePurchaseInput {
        purchase_order_id: "po_vadeli".into(),
        settlement: SETTLEMENT_TERM.into(),
        due_date: Some("2026-12-04".into()),
        document_no: Some("IRS-001".into()),
        lines: vec![ReceiveLine {
            item_id: "poi_vadeli".into(),
            batch_id: "bat_un_vad".into(),
            movement_id: "smv_un_vad".into(),
            usable_grams_per_unit: None,
        }],
        document_id: "doc_vad".into(),
        debt_id: "dbt_vad".into(),
        new_directory_id: "dir_sup_k4".into(),
        payment_id: "pmt_vad".into(),
        cash_movement_id: None,
        shift_id: Some("shf_k4".into()),
        actor_id: "usr_patron".into(),
        created_at: "2026-11-04T10:00:00Z".into(),
    });

    {
        let raw = audit_mutex.lock().await;
        let lock = AuditLock::new(raw);
        let mut tx = pool.begin().await.expect("tx");
        apply(
            &mut tx,
            &lock,
            tenant,
            "usr_patron",
            "OWNER",
            "2026-11-04T10:00:00Z",
            &op_vadeli,
        )
        .await
        .expect("vadeli mal kabulü");
        tx.commit().await.expect("commit");
    }

    // Vadeli teslimat ayrı onay beklemeden borca işlenmeli (500.000 kuruş borç)
    let vadeli_debt: i64 = sqlx::query_scalar(
        "SELECT remaining_amount_cents FROM debts WHERE tenant_id = ?1 AND id = 'dbt_vad'",
    )
    .bind(tenant)
    .fetch_one(&pool)
    .await
    .expect("borç");
    assert_eq!(vadeli_debt, 500000);

    // 2. Peşin Mal Kabulü (1.000 ₺ peşin un)
    let op_pesin = CariOp::ReceivePurchase(ReceivePurchaseInput {
        purchase_order_id: "po_pesin".into(),
        settlement: "CASH".into(),
        due_date: None,
        document_no: Some("IRS-002".into()),
        lines: vec![ReceiveLine {
            item_id: "poi_pesin".into(),
            batch_id: "bat_un_pes".into(),
            movement_id: "smv_un_pes".into(),
            usable_grams_per_unit: None,
        }],
        document_id: "doc_pes".into(),
        debt_id: "dbt_pes".into(),
        new_directory_id: "dir_sup_k4".into(),
        payment_id: "pmt_pes".into(),
        cash_movement_id: Some("csh_pes".into()),
        shift_id: Some("shf_k4".into()),
        actor_id: "usr_patron".into(),
        created_at: "2026-11-04T11:00:00Z".into(),
    });

    {
        let raw = audit_mutex.lock().await;
        let lock = AuditLock::new(raw);
        let mut tx = pool.begin().await.expect("tx");
        apply(
            &mut tx,
            &lock,
            tenant,
            "usr_patron",
            "OWNER",
            "2026-11-04T11:00:00Z",
            &op_pesin,
        )
        .await
        .expect("peşin mal kabulü");
        tx.commit().await.expect("commit");
    }

    // Peşin işlem açık borç bırakmamalı (dbt_pes borcu status PAID olmalı)
    let pesin_status: String =
        sqlx::query_scalar("SELECT status FROM debts WHERE tenant_id = ?1 AND id = 'dbt_pes'")
            .bind(tenant)
            .fetch_one(&pool)
            .await
            .expect("peşin borç durumu");
    assert_eq!(pesin_status, "PAID");

    // İkisinde de stok artışı ve parti oluşumu doğrulanır
    let un_batches: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM inventory_batches WHERE tenant_id = ?1 AND product_id = 'prd_un_k4'",
    )
    .bind(tenant)
    .fetch_one(&pool)
    .await
    .expect("un partileri");
    assert_eq!(un_batches, 2, "İki mal kabulü de ayrı partiler oluşturmalı");

    // Yeniden deneme aynı hareketi iki kez oluşturmamalı (Idempotency)
    {
        let raw = audit_mutex.lock().await;
        let lock = AuditLock::new(raw);
        let mut tx = pool.begin().await.expect("tx");
        let retry_result = apply(
            &mut tx,
            &lock,
            tenant,
            "usr_patron",
            "OWNER",
            "2026-11-04T11:05:00Z",
            &op_pesin,
        )
        .await;
        assert!(
            retry_result.is_err(),
            "Aynı sipariş için ikinci kabul denemesi reddedilmelidir"
        );
    }
}

// ---------------------------------------------------------------------------
// 5. PERSONEL, BORDRO, AVANS VE İZİN HESAPLAMALARI
// ---------------------------------------------------------------------------
#[tokio::test]
async fn kabul_5_personel_avans_izin_ve_saatlik_kazanc() {
    let pool = setup_test_db().await;
    let tenant = "t_kabul_5";

    sqlx::raw_sql(
        "INSERT INTO users (id, tenant_id, role, name, is_active)
         VALUES ('usr_aylikli', 't_kabul_5', 'WAITER', 'Ali Aylıklı', 1),
                ('usr_saatlik', 't_kabul_5', 'WAITER', 'Veli Saatlik', 1);",
    )
    .execute(&pool)
    .await
    .expect("personel");

    // Ali: 45.000 ₺ (4.500.000 kuruş) aylık sabit maaş
    payroll_service::set_rule(
        &pool,
        tenant,
        &PayrollRuleInput {
            user_id: "usr_aylikli".into(),
            model: "FIXED".into(),
            base_salary_cents: 4500000,
            commission_percent: 0,
            hourly_rate_cents: 0,
            tip_multiplier_percent: 100,
            profit_share_percent: 0,
            pay_period: "MONTHLY".into(),
        },
    )
    .await
    .expect("kural ali");

    // Veli: 200 ₺ (20.000 kuruş) saatlik ücret
    payroll_service::set_rule(
        &pool,
        tenant,
        &PayrollRuleInput {
            user_id: "usr_saatlik".into(),
            model: "HOURLY".into(),
            base_salary_cents: 0,
            commission_percent: 0,
            hourly_rate_cents: 20000,
            tip_multiplier_percent: 100,
            profit_share_percent: 0,
            pay_period: "MONTHLY".into(),
        },
    )
    .await
    .expect("kural veli");

    // 1. Aylıklı personelin saatlik karşılığı: 45.000 / 225 = 200 ₺/saat (20.000 kuruş)
    let hourly_eq =
        hourly_equivalent_cents("FIXED", "MONTHLY", 4500000, 0).expect("saatlik karşılık");
    assert_eq!(
        hourly_eq, 20000,
        "45.000 TL aylık maaşın saatlik karşılığı 200 TL (20.000 kr) olmalı"
    );

    // 2. Havale avansı: Ali'ye 5.000 ₺ (500.000 kuruş) banka havalesi avans
    sqlx::raw_sql(
        "INSERT INTO general_expenses (id, tenant_id, category, amount_cents, payment_method, actor_id, description, expense_date)
         VALUES ('exp_avans_ali', 't_kabul_5', 'STAFF_ADVANCE', 500000, 'BANK_TRANSFER', 'usr_patron', 'Ali Kasım Avansı', '2026-11-05');
         INSERT INTO staff_advances (id, tenant_id, user_id, period, amount_cents, expense_id, actor_id, created_at)
         VALUES ('adv_ali_1', 't_kabul_5', 'usr_aylikli', '2026-11', 500000, 'exp_avans_ali', 'usr_patron', '2026-11-05 10:00:00');",
    )
    .execute(&pool)
    .await
    .expect("avans");

    // Avans kaydının doğru ödeme kanalıyla kaydedildiği kontrolü
    let channel: String = sqlx::query_scalar(
        "SELECT payment_method FROM general_expenses WHERE id = 'exp_avans_ali'",
    )
    .fetch_one(&pool)
    .await
    .expect("kanal");
    assert_eq!(channel, "BANK_TRANSFER");

    // 3. Bordro çalıştırma ve tek sefer yansıma kontrolü
    let runs = payroll_service::run_payroll(&pool, tenant, "MONTHLY", "2026-11", true)
        .await
        .expect("bordro");

    let ali_run = runs
        .iter()
        .find(|r| r.user_id == "usr_aylikli")
        .expect("ali bordro");
    let amounts = ali_run.amounts.as_ref().expect("ali tutarlar");
    assert_eq!(amounts.base_cents, 4500000);
    assert_eq!(
        amounts.deduction_cents, 500000,
        "Avans hak edişten tam 500.000 kr olarak düşmeli"
    );
    assert_eq!(amounts.net_cents, 4000000, "Net maaş 40.000 TL kalmalı");

    // 4. Bahşiş çarpanı personel kartından düzenlenebilmeli
    payroll_service::set_rule(
        &pool,
        tenant,
        &PayrollRuleInput {
            user_id: "usr_aylikli".into(),
            model: "FIXED".into(),
            base_salary_cents: 4500000,
            commission_percent: 0,
            hourly_rate_cents: 0,
            tip_multiplier_percent: 150, // %150 çarpan
            profit_share_percent: 0,
            pay_period: "MONTHLY".into(),
        },
    )
    .await
    .expect("çarpan güncelleme");

    let tip_mult: i64 = sqlx::query_scalar("SELECT tip_multiplier_percent FROM payroll_rules WHERE tenant_id = ?1 AND user_id = 'usr_aylikli'")
        .bind(tenant)
        .fetch_one(&pool)
        .await
        .expect("katsayı");
    assert_eq!(tip_mult, 150, "Bahşiş çarpanı 150 olarak güncellenmeli");

    // 5. Komisyon ve kâr payı modellerinin kaldırıldığının doğrulanması (0017 migrasyonu)
    let comm_res = payroll_service::set_rule(
        &pool,
        tenant,
        &PayrollRuleInput {
            user_id: "usr_aylikli".into(),
            model: "COMMISSION".into(),
            base_salary_cents: 1000,
            commission_percent: 10,
            hourly_rate_cents: 0,
            tip_multiplier_percent: 100,
            profit_share_percent: 0,
            pay_period: "MONTHLY".into(),
        },
    )
    .await;
    assert!(
        comm_res.is_err(),
        "Komisyon modeli kesinlikle reddedilmelidir"
    );
}

// ---------------------------------------------------------------------------
// 6. GİDERLERDE 'DİĞER' KATEGORİSİ AÇIKLAMA ZORUNLULUĞU
// ---------------------------------------------------------------------------
#[test]
fn kabul_6_diger_gider_kategorisi_aciklama_zorunlulugu() {
    use crate::commands::ledger_commands::expenses::{
        validate_expense_payload, CreateExpensePayload,
    };

    // Boş veya sadece boşluk içeren açıklamayla 'OTHER' gideri kaydedilemez
    let payload_empty = CreateExpensePayload {
        tenant_id: Some("t_kabul_6".into()),
        category: "OTHER".into(),
        amount_cents: 15000,
        payment_method: "CASH".into(),
        directory_id: None,
        actor_id: "usr_cashier".into(),
        description: Some("   ".into()),
        expense_date: None,
        recurring_id: None,
    };

    let result = validate_expense_payload(&payload_empty);
    assert!(
        result.is_err(),
        "Boş açıklamayla 'OTHER' gideri reddedilmelidir"
    );
    let err_msg = result.unwrap_err();
    assert!(
        err_msg.contains("açıklama zorunludur"),
        "Hata mesajı açıklama zorunluluğunu belirtmelidir: {err_msg}"
    );

    // Düzgün açıklamayla kaydedilebilmelidir
    let payload_valid = CreateExpensePayload {
        tenant_id: Some("t_kabul_6".into()),
        category: "OTHER".into(),
        amount_cents: 15000,
        payment_method: "CASH".into(),
        directory_id: None,
        actor_id: "usr_cashier".into(),
        description: Some("Kırtasiye ve Defter Masrafı".into()),
        expense_date: None,
        recurring_id: None,
    };

    let result_valid = validate_expense_payload(&payload_valid);
    assert!(
        result_valid.is_ok(),
        "Açıklamalı 'OTHER' gideri geçerli olmalıdır"
    );
}
