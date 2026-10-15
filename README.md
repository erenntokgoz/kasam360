# KASAM360

> Restoran, kafe ve barlar için Local-First POS + ERP.

**Vizyon:** En salak kullanıcı 10 saniyede öğrenir; motor Toast/Micros/SambaPOS'u ezer.

---

## Neden KASAM360

- **Local-First:** İnternet kesilse de çalışır. Veri işletmenin kendi bilgisayarında.
- **Gerçek maliyet:** Sahte formüller yok. FIFO parti/lot üzerinden stok düşümü.
- **Tahrif edilemez denetim:** SHA-256 zincirli `audit_ledger`. UPDATE/DELETE trigger ile yasak.
- **Multi-tenant:** Her sorguda `tenant_id`. Çapraz işletme sızıntısı imkânsız.
- **Apple HIG sadeliği:** Liquid Glass arayüz, tek elle kullanılabilir.
- **Kurumsal derinlik:** Toast/Micros seviyesinde iş mantığı.

---

## Özellikler

**Operasyon**
- Masa planı + kroki editörü (sürükle-bırak, snap, şablon)
- POS + sepet + parçalı ödeme + veresiye
- KDS (mutfak) + istasyon yönetimi
- Kasa istasyonu + vardiya + Z-Raporu
- Rezervasyon + bekleme sayacı

**Yönetim**
- Hesap Defteri (cari, borç/alacak, net bakiye, P&L)
- Personel 360° (maaş, bahşiş, KPI, zimmet)
- Envanter 360° (reçete, tedarikçi, raf ömrü, fire, sayım)
- Menü & fiyat yönetimi (modifier, dinamik tarife)
- Rapor & analiz (BCG, kombinasyon, yoğun saat, hedef/rakip)
- Platform konsolu (MASTER): tenant, şube, cihaz, lisans, IT

**Güvenlik**
- 13 P0 güvenlik kilidi
- RBAC (6 rol + 18 yetenek)
- Anlık PIN onayı (void/indirim/ikram)
- Audit zinciri (tahrif edilemez)
- KVKK maskeleme
- 2FA + oturum yönetimi

---

## Mimari

```
kasam360/
├── backend/     Tauri 2 + Rust + SQLite (çekirdek)
├── desktop/     React 18 + Vite + TypeScript (UI)
├── mobile/      boş (Faz 18+)
└── packages/    Rust → TS tip üretimi (ts-rs)
```

**Stack:**

| Katman | Teknoloji |
|---|---|
| Kabuk | Tauri 2 |
| Dil | Rust (backend) / TypeScript strict (frontend) |
| Veritabanı | SQLite + sqlx 0.8 (WAL, foreign_keys ON) |
| Async | tokio |
| Kripto | argon2 (PHC), sha2 |
| UI | React 18.3 + Vite 6 + Tailwind 4 |
| State | Zustand 5 + TanStack Query 5 |
| Router | TanStack Router 1 |

---

## Durum

| Alan | İlerleme |
|---|---|
| Backend | ✅ %100 (Faz 0-16.5, 957 test, 15/15 P0 kapalı) |
| Frontend | ⏳ Faz 17 sıfırdan yazılıyor |
| Mobile | ❌ Faz 18+ |
| Web sitesi | 📌 Faz 22 |
| Ödeme | 📌 Faz 23 |

**Komut envanteri:** 189 IPC komutu · **Tablo:** 64 · **Test:** 957 backend

---

## Hızlı Başlangıç

### Gereksinimler

- Rust (stable) — `rust-toolchain.toml` otomatik yönetir
- Node.js 20+
- Tauri CLI: `cargo install tauri-cli`

### Backend

```bash
cd backend
cargo check
cargo test
```

### Desktop

```bash
cd desktop
npm install
npx tsc --noEmit
npx vitest run
npm run dev
```

### Tauri (tam uygulama)

```bash
cd backend
cargo tauri dev
```

---

## Kalite Kapıları

Her PR'da çalışır:

```bash
cd backend && cargo check --all-targets      # 0 hata, 0 uyarı
cd backend && cargo test                     # 100% pass
cd backend && cargo clippy -- -D warnings    # 0 uyarı (yeni dosyalarda)
cd desktop && npx tsc --noEmit               # 0 hata
cd desktop && npm run lint                   # 0 hata
cd desktop && npx depcruise src/             # 0 katman ihlali
cd desktop && npx vitest run                 # 100% pass
```

**Ek taramalar:**
```bash
grep -rP "[\x{1F300}-\x{1F9FF}]" desktop/src/   # Emoji → 0
grep -rE "bg-gradient" desktop/src/              # Gradient → 0
grep -rn "unwrap()\|expect(" backend/src/        # Prodüksiyon → 0
```

---

## Dokümantasyon

- **`AGENTS.md`** — Proje anayasası (en üst otorite)
- **`agents/skills/`** — 9 agent skill (forbidden, liquid-glass, anti-ai-slop, ipc-contract, rbac-matrix, ux-writer-tr, design-review, context, stack)
- **`CONTRIBUTING.md`** — Katkı rehberi
- **`CHANGELOG.md`** — Sürüm geçmişi

---

## Roller

| Rol | Kod | Kapsam |
|---|---|---|
| MASTER | 1111 | Platform yöneticisi (tenant, şube, lisans) |
| OWNER | 2222 | İşletme sahibi |
| MANAGER | 3333 | Müdür (vardiya, onay, rapor) |
| CASHIER | 4444 | Kasiyer (ödeme, vardiya) |
| WAITER | 5555 | Garson (masa, sipariş) |
| KITCHEN | 6666 | Mutfak (KDS) |

---

## Lisans

MIT — `LICENSE` dosyasına bakın.

---

## Kaynak

- Repo: [github.com/erenntokgoz/kasam360](https://github.com/erenntokgoz/kasam360)