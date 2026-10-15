# KASAM360 — Proje Anayasası v3.0

> Bu doküman KASAM360 reposunda çalışan tüm AI agent'lar için **en üst otoritedir**. Uydurma, varsayım, kanıtsız kural değişikliği YASAK. Değişiklik ancak kullanıcı onayıyla ve bu dosyanın güncellenmesiyle yapılır.

---

## 1. PROJE KİMLİĞİ

- **Ürün:** Restoran/Kafe/Bar için Local-First POS + ERP
- **Repo:** github.com/erenntokgoz/kasam360
- **Yapı:** `backend/` (Tauri + Rust + SQLite) · `desktop/` (React + Vite + TS) · `mobile/` (boş, Faz 18+)
- **Vizyon:** "En salak kullanıcı 10 saniyede öğrenir; motor Toast/Micros/SambaPOS'u ezer."
- **Felsefe:** Ön yüz Apple HIG sadeliği, arka plan kurumsal derinlik
- **Dil:** Türkçe varsayılan (kod değişkenleri İngilizce), ileride EN + AR
- **Hedef:** Tek şubeli esnaftan çok şubeli franchise'a
- **Çalışma modu:** Local-First — internet olmasa da çalışır

---

## 2. SOURCE OF TRUTH (Değiştirilemez)

| Kural | Zorunlu |
|---|---|
| **Para** | Tüm tutarlar INTEGER kuruş (`*_cents`). Float YASAK. |
| **Kimlik** | Argon2id PHC hash. Düz metin YASAK. |
| **FIFO** | `inventory_batches` üzerinden gerçek parti/lot. Sahte %35 formülü YASAK. |
| **Audit** | `audit_ledger` SHA-256 zinciri. UPDATE/DELETE YASAK (trigger zorlar). |
| **ID** | Prefixed ULID (`ord_`, `txn_`, `dir_`, `usr_`…). AUTOINCREMENT YASAK. |
| **Multi-tenant** | Her sorguda `tenant_id` ZORUNLU. Filtresiz YASAK. |
| **Hata** | Finansal okumada `unwrap_or(0)` YASAK; `?` ile yükseltilir. |

---

## 3. KESİN YASAKLAR

### 3.1 Kod
- Prodüksiyonda `panic!`, `unwrap()`, `expect()`, `todo!()` YASAK
- TypeScript'te `any`, `@ts-ignore`, `as unknown as X` YASAK
- Filtresiz SQL YASAK
- `audit_ledger` UPDATE/DELETE YASAK
- `main.rs`'te mükerrer IPC YASAK (`kasam360_core::run()` delegasyonu)
- Google Cloud / harici bulut YASAK
- Donanım çağrıları blocking YASAK (async kuyruk + 2sn timeout)
- Mock veri prodüksiyon kodunda YASAK

### 3.2 UI (AI Slop)
- Emoji UI'da YASAK (✨🚀🔥⭐💡🎯👋💪🧠🪄)
- Klişe copy YASAK ("Hoş geldin", "Muhteşem", "Oops", "Powered by AI")
- Gradient YASAK (primary buton hariç: dikey 180°, marka açık→koyu)
- Undraw / Storyset / Popsy illüstrasyon YASAK
- Fake sparkline / anlamsız SVG wave YASAK
- Ham SHA-256 hash UI'da YASAK (yerine "Mühürlü" rozeti — metin + ikon, emoji değil)
- Karışık ikon kütüphanesi YASAK (yalnız Lucide + Phosphor, 1.5px stroke)
- Ham Tailwind ekranlarda YASAK (design-system kullan)
- Beyaz zemin + siyah yazı YASAK (cam olacak)
- Turuncu buton YASAK (palet içi `warning` #FF9F0A kullan)
- İngilizce metin YASAK (kod değişkenleri hariç)
- Saf siyah `#000` / saf beyaz `#FFF` YASAK
- Neon / doygun renkler YASAK
- Generic AI mavisi `#3B82F6` YASAK (marka `#0A84FF` / `#007AFF`)

### 3.3 Mimari
- `tenant_id` filtresiz sorgu YASAK
- Cross-tenant veri sızıntısı YASAK
- Feature flag kapalıyken route açık YASAK (404 dönmeli)
- Backend'de yeni IPC komutu ekleme (Faz 17 boyunca dondurulmuş)
- Katman sınırı ihlali YASAK (depcruise zorlar)

### 3.4 Finansal Sessiz Hata
- Finansal toplamlarda `unwrap_or(0)`, `unwrap_or_default()`, `unwrap_or_else(|| 0)` YASAK
- Gerekçe: SQL hatası sıfıra dönüşünce P&L "zarar yok" der ve **hatasız** görünür. Yanlış rapor, hata mesajından daha tehlikelidir.
- Zorunlu yazım: `.map_err(|e| e.to_string())?` — hata yukarı taşınır.
- Kapsam: `debts`, `debt_payments`, `general_expenses`, `receipts`, `orders`, `cash_movements`, `shifts`, `budget_limits`, `recurring_expenses` üzerinden gelen her para/tutar/sayaç okuması.
- Test: hata senaryosu `Err` döndüğünü kanıtlamalı, `0` dönmediğini de.

---

## 4. LIQUID GLASS / APPLE HIG

### 4.1 Felsefe
- Referans: Apple iOS 27 + macOS 27 + visionOS + Linear + Vercel + Arc + Raycast + Wallet
- "Her şey havada yüzer" (sidebar, topbar, kart, modal — min 16px boşluk)
- AI slop sıfır tolerans
- **Cam blur değil, refraksiyondur** (Apple'ın tanımı)

### 4.2 Renk Paleti (Apple System Colors)

**Dark Mode:**
```
--bg-base:        #0B0C0E
--bg-surface:     #16171A
--bg-elevated:    #1F2024
--border:         #26272B
--border-strong:  #34353A

--text-primary:   #F5F5F7
--text-secondary: rgba(245, 245, 247, 0.64)
--text-tertiary:  rgba(245, 245, 247, 0.40)
--text-quaternary:rgba(245, 245, 247, 0.24)

--brand:          #0A84FF
--brand-hover:    #409CFF

--success:        #30D158
--warning:        #FF9F0A
--danger:         #FF453A
--info:           #64D2FF
--purple:         #BF5AF2
--pink:           #FF375F
--yellow:         #FFD60A
```

**Light Mode:**
```
--bg-base:        #FAFAFA
--bg-surface:     #FFFFFF
--bg-elevated:    #F5F5F7
--border:         #E5E5EA
--border-strong:  #D1D1D6

--text-primary:   #0A0B0F
--text-secondary: rgba(10, 11, 15, 0.64)
--text-tertiary:  rgba(10, 11, 15, 0.40)
--text-quaternary:rgba(10, 11, 15, 0.24)

--brand:          #007AFF
--brand-hover:    #0066CC

--success:        #34C759
--warning:        #FF9500
--danger:         #FF3B30
--info:           #32ADE6
--purple:         #AF52DE
--pink:           #FF2D55
--yellow:         #FFCC00
```

**Kural:** Bu değerlerin dışında renk YASAK. Yeni renk gerekirse önce AGENTS.md güncellenir.

### 4.3 Cam Katmanları (5 seviye)

**Dark:**
```
--glass-thin:    rgba(255, 255, 255, 0.03);
--glass-regular: rgba(255, 255, 255, 0.05);
--glass-thick:   rgba(255, 255, 255, 0.08);
--glass-heavy:   rgba(22, 23, 26, 0.68);
--glass-ultra:   rgba(31, 32, 36, 0.85);
```

**Light:**
```
--glass-thin:    rgba(255, 255, 255, 0.40);
--glass-regular: rgba(255, 255, 255, 0.60);
--glass-thick:   rgba(255, 255, 255, 0.75);
--glass-heavy:   rgba(255, 255, 255, 0.85);
--glass-ultra:   rgba(255, 255, 255, 0.92);
```

### 4.4 Cam Fiziği (ZORUNLU)

```css
backdrop-filter: blur(40px) saturate(180%);
-webkit-backdrop-filter: blur(40px) saturate(180%);

border: 1px solid var(--border);
border-top-color: rgba(255, 255, 255, 0.14);

box-shadow:
  inset 0 1px 0 0 rgba(255, 255, 255, 0.10),
  inset 0 -1px 0 0 rgba(0, 0, 0, 0.20),
  0 20px 60px -10px rgba(0, 0, 0, 0.45),
  0 0 0 1px rgba(0, 0, 0, 0.35);
```

### 4.5 Üç Katmanlı Motor (Tier A/B/C)

| Tier | Ne zaman | İçerik | Maliyet |
|---|---|---|---|
| **A — CSS cam** | Her zaman, tüm platformlar | `backdrop-filter` + gradyan kenarlık + iç parlama | Düşük |
| **B — SVG refraksiyon** | Yalnız Chromium + sabit boyut + bütçe | `feDisplacementMap` + specular rim | Yüksek |
| **C — Opak** | `prefers-reduced-transparency`, WebKitGTK, düşük güç | Sıcak opak yüzey | Sıfır |

**Kritik:** Tauri Linux'ta **WebKitGTK** kullanır. WebKit, `backdrop-filter` içinde SVG filtresini desteklemez → **Tier A tek başına güzel olmak zorundadır.**

**Performans bütçesi:**
- Ekranda aynı anda max **3 Tier B** öğe
- Kaydırma/animasyon sırasında Tier B kapalı
- `IntersectionObserver` ile yalnız görünür öğeler
- 60 fps altına düşerse otomatik Tier A

**8 zorunlu teknik kural (kaynaklı):**
1. `backdrop-filter` yalnız öğenin arkasını görür → çevre için katmanı büyüt + `mask-image`
2. Kırpma için `mask-image` kullan (`overflow: hidden` filtre öncesi keser)
3. Büyütülmüş katmana `pointer-events: none` ver
4. Kaydırmada titreme önle: üst kenara opak→şeffaf gradyan maske
5. 3B kalınlık: ikinci katman (blur 8px + brightness)
6. Her SVG filtre örneği GPU rezerve eder → max 3 Tier B
7. SVG displacement süper örnekleme yapmaz → `scale` sınırla + hafif blur
8. Yalnız sabit boyutlu yuvarlak dikdörtgen + daire (metin/ikon desteklenmez)

### 4.6 Ambiyans (ZORUNLU)

Zemin düz olamaz. Her ekranın arkasında **2 radyal blob**:

```css
/* Dark */
body {
  background: var(--bg-base);
  background-image:
    radial-gradient(ellipse 80% 60% at 15% 0%,
      rgba(10, 132, 255, 0.08), transparent 60%),
    radial-gradient(ellipse 60% 50% at 100% 100%,
      rgba(191, 90, 242, 0.06), transparent 60%);
}

/* Light */
body {
  background: var(--bg-base);
  background-image:
    radial-gradient(ellipse 80% 60% at 15% 0%,
      rgba(0, 122, 255, 0.05), transparent 60%),
    radial-gradient(ellipse 60% 50% at 100% 100%,
      rgba(175, 82, 222, 0.04), transparent 60%);
}
```

**Kural:** Ambiyans olmadan cam görünmez.

### 4.7 Tokenlar

**Radius:** Yalnız 4, 8, 12, 16, 20, 24 (başka değer YASAK)

**Gölge:** 4 seviye (shadow-sm, shadow-md, shadow-lg, shadow-xl)

**Font:** SF Pro / Inter Tight — sadece **400, 500, 600** (700 YASAK)

**Font boyutları:**
```
text-title-1:    28px / 600 / -0.02em
text-title-2:    22px / 600 / -0.01em
text-headline:   17px / 600 / -0.02em
text-body:       17px / 400 / -0.01em
text-callout:    16px / 400 / 0
text-subheadline:15px / 400 / 0
text-footnote:   13px / 400 / 0
text-caption-1:  12px / 400 / 0
text-caption-2:  11px / 500 / 0.01em
```

**Animasyon:** 100, 150, 250, 400ms — 2 easing:
- `cubic-bezier(0.32, 0.72, 0, 1)` (default)
- `cubic-bezier(0.4, 0, 0.2, 1)` (snappy)

**İkon:** Lucide + Phosphor, 1.5px stroke

**Sayılar:** `font-variant-numeric: tabular-nums` (fiyat, KDV, toplam)

### 4.8 Erişilebilirlik (ZORUNLU)

| Tercih | Davranış |
|---|---|
| `prefers-reduced-transparency` | Tüm cam → Tier C opak |
| `prefers-contrast: more` | Kenarlık kalınlığı +%100, kontrast ≥ 7:1 |
| `prefers-reduced-motion` | Animasyon 0ms |
| Klavye | Her etkileşimli öğede görünür `focus-visible` halkası |
| Dokunma | Min 44×44 px |
| Kontrast | Gövde ≥ 4.5:1, büyük metin ≥ 3:1, para/uyarı ≥ 7:1 |

### 4.9 Dark + Light Mode

Her ekran ikisini de destekler. "Dark yeter" YASAK. Tema toggle üst sağda. Sistem tercihi varsayılan.

### 4.10 Sayfa Yapısı

- **Login + PIN:** Tam ekran (sidebar yok)
- **Diğer tüm ekranlar:** FloatingSidebar (72px, 16px havada) + FloatingTopBar (16px havada) + ContentArea
- **Modal:** GlassModal (backdrop-blur 60px, ultra seviye)

---

## 5. BACKEND MİMARİSİ

### 5.1 Durum

- **Faz 0-16.5 tamamlandı**
- **957 test pass, 15/15 P0 kapalı**
- **189 IPC komutu** dondurulmuş
- **64 tablo** (`schema.sql` 1.319 satır)
- **63 indeks, 3 audit trigger**
- **Stack:** Tauri 2 + Rust + sqlx 0.8 + tokio + argon2 + SHA-256
- **Commit:** `0a40072`

### 5.2 Kritik Gerçekler

- **HTTP API YOK** — sadece Tauri IPC (mobil doğrudan bağlanamaz)
- **Realtime YOK** — polling gerekli
- **Dosya yükleme YOK**
- **Pagination** yalnız `audit_commands.rs`'de

### 5.3 Klasör Yapısı

```
backend/
├── migrations/
│   ├── schema.sql
│   └── seed.sql
└── src/
    ├── commands/       IPC handler'lar
    ├── services/       İş mantığı
    ├── repositories/   Veri erişim (zayıf)
    ├── domain/         Modeller, errors, money
    ├── db/             SQLite, migration
    ├── rbac.rs         Rol kontrolü
    ├── auth.rs         Argon2id
    └── id_generator.rs Prefixed ULID
```

### 5.4 Audit Zinciri

- Kanonik form: `sequence:timestamp:actor_id:actor_role:action:resource_id:payload_json:previous_hash`
- SHA-256, `hash_version = 1` dondurulmuş
- **3 trigger:** `prevent_update`, `prevent_delete`, `validate_insert`
- 8 kategori: `SISTEM`, `GUVENLIK`, `FINANS`, `PERSONEL`, `SIPARIS`, `MENU`, `YETKI`, `DIGER`
- **DTO ham hash taşımaz**, yalnız `sealed: bool` döner

### 5.5 ID Standardı

| Varlık | Prefix |
|---|---|
| Tenant | `tnt_` |
| Branch | `brn_` |
| Kullanıcı | `usr_` |
| Masa | `tbl_` |
| Sipariş | `ord_` |
| Sipariş kalemi | `itm_` |
| Ödeme | `txn_` |
| Vardiya | `sft_` |
| Kasa hareketi | `csh_` |
| Cari kart | `dir_` |
| Borç/Alacak | `dbt_` |
| Gider | `exp_` |
| Denetim | `aud_` |
| Reçete | `rcp_` |
| Parti/lot | `lot_` |
| Terminal | `dev_` |

### 5.6 Kritik İş Akışları

**Ödeme (tek transaction):**
```
process_payment
  → payment_mutex + audit_mutex (sabit sıra, deadlock önleme)
  → calculate_server_truth (sunucu toplamı tek doğruluk)
  → check_idempotency
  → consume_discount_approval (indirim varsa jeton zorunlu)
  → insert_sale_event
  → execute_fifo_deduction (stok)
  → audit payment:settled_fifo
  → tx.commit()
```

**Veresiye:** Kasa hareketi YOK, cari borç açılır, `debtDirectoryId` zorunlu.

**Parçalı ödeme:** FIFO **son dilimde** tek seferde yapılır (çift düşüm engeli).

**PIN onayı (`verify_manager_pin`):**
- Jeton TTL: 30 sn
- Kapsam: tenant + işlem + kaynak + tutar
- 5 hatalı → 300 sn kilit (`approval_attempts` tablosu)
- Büyük indirim: %20 veya 50.000 kuruş → OWNER/MANAGER (MASTER hariç)
- `managerPin` alanı **kaldırıldı** — yalnız `verify_manager_pin` üzerinden

**Net bakiye:** `net = alacaklar − borçlar − patron şahsi çekimi`

---

## 6. FRONTEND MİMARİSİ (FAZ 17)

### 6.1 Durum

- **Sıfırdan yazılacak** — mevcut `desktop/` referans sözleşme olarak kalır
- **189 komut** bağlanacak
- **14 ekran** + 8 view + 6 rol + 11 bayrak + 18 yetenek
- **Liquid Glass** 3 katman + Apple HIG

### 6.2 Teknoloji Yığını

| Katman | Paket | Sürüm |
|---|---|---|
| Çatı | `react` + `react-dom` | 18.3.x |
| Build | `vite` | 6.x |
| Dil | `typescript` | 5.7.x (strict) |
| Stil | `tailwindcss` | 4.x (`@theme`) |
| Router | `@tanstack/react-router` | 1.x (hash history) |
| Sunucu durumu | `@tanstack/react-query` | 5.x |
| İstemci durumu | `zustand` | 5.x |
| Form | `react-hook-form` + `zod` | 7.x / 3.x |
| Tablo | `@tanstack/react-table` | 8.x |
| Grafik | `recharts` | 2.x |
| İkon | `lucide-react` + `@phosphor-icons/react` | latest |
| Hareket | `motion` | 12.x |
| Bildirim | `sonner` | 1.x |
| Font | `geist` / SF Pro | — |

**Yasaklı paketler:** `axios`, `lodash`, `moment`, `redux`, `styled-components`, `emotion`, `chakra-ui`, `mantine`, `antd`, `react-router-dom`, `formik`, `yup`, `three.js`, `chart.js`, `@mui/*`, `next`.

### 6.3 Klasör Yapısı

```
desktop/src/
├── app/                App.tsx, providers, router, error-boundary
├── design-system/      Ham Tailwind SADECE burada
│   ├── tokens/         colors, typography, spacing, radius, shadows, motion
│   ├── primitives/     Box, Text, Icon, Stack, Inline (≤150 satır)
│   ├── surfaces/       GlassSurface, FloatingSidebar, FloatingTopBar, GlassModal
│   ├── controls/       AppleButton, GlassInput, GlassSelect, GlassKeypad
│   ├── feedback/       DynamicIslandToast, Tooltip, Skeleton
│   └── layout/         AppShell, ContentArea, PageContainer
├── screens/            14 ekran
│   ├── auth/           LoginPage, PinScreen
│   ├── floor/          masalar + kroki
│   ├── pos/            katalog + sepet + ödeme
│   ├── kds/
│   ├── cashier/
│   ├── end-of-day/
│   ├── owner/
│   ├── management/
│   └── platform/
├── stores/             Zustand (auth, cart, floor)
├── services/           ipc/, rbac/, sound/
└── lib/                Saf yardımcılar
```

### 6.4 Katman Sınırları (depcruise zorlar)

| Katman | İçe aktarabilir | Yasak |
|---|---|---|
| `design-system` | design-system, lib | screens, stores, services |
| `screens` | design-system, stores, services, lib | başka ekran |
| `stores` | services, lib | screens, design-system |
| `services` | lib, Tauri API | screens, stores |
| `app` | her şey | — |

**İki kesin kural:**
1. Ekran ham Tailwind yazamaz → lint hatası
2. `design-system` ekran bilmez → "masa", "adisyon" kelimeleri geçemez

### 6.5 8 Ana View

| View | Türkçe | Ana Rol |
|---|---|---|
| FLOOR | Masalar | WAITER, OWNER, MANAGER |
| POS | Sipariş & Ödeme | WAITER, CASHIER |
| KDS | Mutfak | KITCHEN |
| CASHIER | Kasa | CASHIER |
| END_OF_DAY | Hesap Defteri | OWNER, MANAGER |
| OWNER_DASHBOARD | İşletme | OWNER |
| MANAGEMENT | Yönetim | MANAGER, OWNER (gizli) |
| PLATFORM | Platform | MASTER |

---

## 7. ROLLER VE YETKİ SINIRLARI

| Rol | Kod | Yetki |
|---|---|---|
| MASTER | 1111 | Platform, tenant, feature flags, şube |
| OWNER | 2222 | İşletme sahibi, tüm işlemler |
| MANAGER | 3333 | Vardiya, onay, kısmi rapor |
| CASHIER | 4444 | Kasa, ödeme, vardiya |
| WAITER | 5555 | Masa, sipariş |
| KITCHEN | 6666 | KDS, mutfak |

**Kurallar:**
- MASTER POS/Floor/KDS rotalarına **giremez** (404)
- Void/indirim/ikram → **anlık PIN modalı** (sekme değil)
- Şube ekle/sil → sadece MASTER
- Patron panelinde "Şubeler" sekmesi YOK (sadece geçiş dropdown)
- Personel soft-delete (silme YASAK, pasife alınır)
- Maaş tutarı sadece OWNER görür (MANAGER toplam görür)
- Onaylayan ≠ işlemi yapan (`require_distinct_approver`)

---

## 8. FEATURE FLAGS (11 Adet)

| Kod | Varsayılan |
|---|---|
| `feat_kds` | AÇIK |
| `feat_qr_menu` | AÇIK |
| `feat_delivery` | KAPALI |
| `feat_caller_id` | KAPALI |
| `feat_table_order` | AÇIK |
| `feat_seat_split` | KAPALI (kod yok: `seat_number` hiçbir dosyada geçmiyor) |
| `feat_recipe_bom` | AÇIK |
| `feat_dynamic_pricing` | KAPALI |
| `feat_ledger_cari` | AÇIK |
| `feat_multi_branch` | KAPALI |
| `feat_loss_radar` | AÇIK |

**Override zinciri:** tenant → branch (user override YOK).

**Kural:**
- Kapalıysa route **404** döner, öğe render edilmez
- Bir bayrak **yalnız arkasında komut varsa** AÇIK olabilir
- MASTER rolü muaf **değildir**; oturumun modül listesi tek kaynak

---

## 9. 13 P0 GÜVENLİK KİLİDİ

1. Sahte FIFO kaldır → gerçek parti/lot
2. Parçalı ödemede çift stok düşümü engeli
3. `close_day` açık sıfırlama sabotajı kaldır
4. Kasa kart/nakit ayrımı
5. KDS O(N) event taraması fix
6. `audit_mutex` + `payment_mutex` ayrımı
7. Fiyat kayması dondurma
8. Parçalı ödeme bakiye formülü düzelt
9. Cross-tenant PIN fallthrough kapat
10. `caller_role` oturum doğrulaması
11. `void_order` PAID/CLOSED yasak
12. Negatif modifier fiyat engeli
13. 5 hatalı PIN + `busy_timeout(5000)`

---

## 10. KOD YAZIM KURALLARI

- Yorumlar **Türkçe** (neden yapıldığı, ne değil)
- Identifiers **İngilizce** (mevcut convention)
- **Dosya boyutu:** max 500 satır (aşarsa modüllere böl)
- **Bileşen boyutu:** max 300 satır
- Dosyalar **UTF-8 (BOM'suz)**
- **`displayName` + `forwardRef`** her custom bileşende
- Türkçe karakterler doğru kodlanacak (ı, ş, ğ, ü, ö, ç)
- Yorum satırı "neden" der, "ne" demez

---

## 11. TEST PROTOKOLÜ

Her batch sonunda:

```bash
cd backend && cargo check --all-targets      # 0 hata, 0 uyarı
cd backend && cargo test                     # 100% pass
cd backend && cargo clippy -- -D warnings    # 0 uyarı (yeni dosyalarda)
cd desktop && npx tsc --noEmit               # 0 hata
cd desktop && npm run lint                   # 0 hata
cd desktop && npx depcruise src/             # 0 ihlal
cd desktop && npx vitest run                 # 100% pass
cd desktop && npm run build                  # başarılı
```

**Ek taramalar:**
```bash
grep -rP "[\x{1F300}-\x{1F9FF}]" desktop/src/   # Emoji → 0
grep -rE "bg-gradient" desktop/src/              # Gradient → 0 (AppleButton hariç)
grep -rn "unwrap()\|expect(" backend/src/        # Prodüksiyon → 0
grep -rn "tenant_id" backend/src/ | wc -l        # Her sorguda olmalı
```

**Bir kapı geçilmeden sonraki faza GEÇİLMEZ.**

---

## 12. AGENT ÇALIŞMA PROTOKOLÜ

### 12.1 Öncesinde

- Bu dosyayı oku
- İlgili domain kurallarını oku (`agents/skills/`)
- Baseline al: `npx tsc --noEmit`

### 12.2 Sırasında

- Sadece istenen değişikliği yap
- Kod yorumlarını Türkçe yaz
- Yetki matrisini ihlal etme
- Liste dışına çıkma, madde atlama

### 12.3 Sonrasında

- Test protokolünü çalıştır
- Kanıt göster (konsol çıktısı)
- AI slop taraması yap
- **Her batch sonunda DUR, onay bekle**

### 12.4 Kanıt Zorunluluğu

- **Screenshot:** Gerçek Chrome çıktısı (Gemini mockup YASAK)
- **Kod içeriği:** Tam metin ("şu dizinde" YASAK)
- **Test çıktısı:** PASS gösterilmesi
- **Batch atlama YASAK**

### 12.5 Eksik İş Yapma

- Agent verilen listedeki her maddeyi birebir uygular
- "Yakın", "benzer", "yeterli" gibi ifadeler YASAK
- Emin değilsen **DUR ve sor**

---

## 13. SKILL REFERANSLARI

Proje kökündeki `agents/skills/` altında 9 skill:

| # | Skill | Ne zaman |
|---|---|---|
| 1 | `kasam360-forbidden` | Her oturumda (always) |
| 2 | `kasam360-context` | Her oturumda (always) |
| 3 | `kasam360-stack` | Teknoloji kararı verirken |
| 4 | `liquid-glass-motor` | Design system yazarken (F1, F2) |
| 5 | `anti-ai-slop` | Her ekran/bileşen yazarken |
| 6 | `design-review` | Her batch sonunda |
| 7 | `ipc-contract` | Backend çağrısı yazarken (F3+) |
| 8 | `rbac-matrix` | Route guard ve UI kapısı yazarken (F4, F5) |
| 9 | `ux-writer-tr` | Her metin yazarken |

**Kural:** Skill içeriği bu dosyayla çelişirse → **AGENTS.md kazanır**, skill düzeltilir.

---

## 14. FAZ 17 SIRASI

```
F0  İskele (Vite + TS + Tailwind + Router + Query + mock dispatcher)
F1  Token + cam motoru
F2  Primitifler
F3  Sözleşme katmanı (189 komut + hata sözlüğü)
F4  Kimlik & kabuk (Login, PIN, AppShell, Sidebar, Topbar)
F5  RBAC & bayraklar
F6  FLOOR
F7  POS & ödeme
F8  KDS & CASHIER
F9  END_OF_DAY
F10 OWNER
F11 Raporlar
F12 PLATFORM
F13 Cila & performans
F14 Mobil kararı
```

Her faz sonunda DUR + onay.

---

## 15. ÖZET — "YAPMA" LİSTESİ

- Emoji, gradient, jargon
- `panic!`, `unwrap()`, `any`
- Filtresiz SQL, cross-tenant
- Sahte FIFO, hash UI'da
- Ham Tailwind, karışık ikon
- İngilizce metin
- "Dark yeter" (light da olacak)
- Gemini mockup (gerçek Chrome)
- "Şu dizinde" (tam içerik)
- Batch atlama (her batch onay sonrası)
- Liste dışına çıkma, madde atlama
- `#3B82F6` gibi generic AI mavisi (Apple `#0A84FF` kullan)
- Saf siyah `#000` / saf beyaz `#FFF` (sıcak tonlar kullan)
- Neon / doygun renkler (Apple system colors kullan)
- Backend değişikliği (Faz 17 boyunca donmuş)
- `unwrap_or(0)` finansal okumada
- `VITE_*` env'de gizli anahtar
- Default PIN prodüksiyonda
- Test Rolleri menüsü prodüksiyonda
- `DEFAULT_TENANT` fallback
- Audit hash UI'da
- 700 font-weight
- Turuncu buton
- Undraw / Storyset / Popsy
- Fake sparkline
