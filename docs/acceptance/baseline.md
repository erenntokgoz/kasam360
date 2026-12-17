# Q01 Başlangıç ve test ortamı kaydı

Tarih: 6 Kasım 2026 (Europe/Istanbul). Bu kayıt Q01 başlangıç durumunu gösterir; temiz HEAD'in veya yayımlanmış ürünün doğrulaması değildir. Testler mevcut kullanıcı çalışma ağacında çalıştırılmıştır.

## Depo ve kullanıcı değişiklikleri

| Depo | Dal / HEAD | Başlangıç durumu |
|---|---|---|
| `kasam360` | `develop`, `56c8224ac93b1f2420369a5b8cf74b9e768976cb`, origin'den 38 commit önde | Kirli; çok sayıda izlenen ve yeni dosya. Tam başlangıç listesi [working-tree-kasam360.txt](working-tree-kasam360.txt) içinde. |

Hiçbir dosya resetlenmedi, stash edilmedi veya topluca silinmedi. Q01 kapsamında değiştirilen tek izlenen dosya yok; Q01 kayıtları yeni dokümanlardır. Her iki dal da ürün değişikliği içermeden mevcut kullanıcı durumunda bırakılmıştır.

## Servis, build ve veri şeması

- Desktop `npm run build` başarılı; Vite 6.4.4 üretim bundle'ı oluştu. JS build etiketi `index-DZjPWEby.js`; 654.76 kB chunk için mevcut boyut uyarısı var.
- Web `npm run build` başarılı; Next.js 16.4.3 build ID `5AzUN4E68aHCNcdhMKTSa`. Build `.env.local` dosyasının varlığını bildirdi; değerler okunmadı veya kayda alınmadı.
- API için yayımlanmış derleme çıktısı yok; paket `0.1.0`, çalışma biçimi `tsx`, `npm run typecheck` başarılı.
- Rust çekirdek paketi `kasam360-core v0.2.0`. Migration kaynağında ana sürüm 18 kayıtlı. Çalışan KASAM360 DB'si yoktu; gerçek yerel DB şeması bu nedenle doğrulanmadı.
- Çalışan build'ler arasında ortak, sürümlenmiş API/IPC kontrat revision'ı veya test ekranı `buildId`'si yok. Bu uyum Q01'de doğrulanamadı; C01/C02'nin donduracağı kontrat revision'ı ve sürüm etiketi bu açığı kapatmalıdır.

## Başlangıç testleri

Komutlar 6 Kasım 2026'da birer kez, mevcut kirli `kasam360` çalışma ağacında çalıştırıldı. Bu sonuçlar clean HEAD'e atfedilmez.

| Klasör | Komut | Gerçek sonuç |
|---|---|---|
| `backend` | `cargo test --lib` | Başarısız: 1.205 test, 1.204 geçti, 1 kaldı. `services::lan_sync::network_tests::iki_kurulum_eslesir_para_cogunlukla_yazilir_cihaz_kaybinda_durur` beklenen son işlem yerine `Pending` (`op_lost`) döndürdü; `src/services/lan_sync/network_tests.rs:206`. Bu test Q01 öncesi mevcut kodda ilk çalıştırmada başarısız gözlendi; kullanıcı değişikliklerinin hangisinin sebep olduğu kanıtlanmadı. |
| `desktop` | `npm run test` | Başarılı: 43 dosya, 187 test. İki testte SSR `useLayoutEffect` uyarısı çıktı; testler geçti. |
| `desktop` | `npm run build` | Başarılı; Vite büyük chunk uyarısı (654.76 kB). |
| `web` | `npm run test` | Başarılı: 1 dosya, 1 test. |
| `web` | `npm run build` | Başarılı; 22 statik sayfa üretildi. |

Backend LAN testlerindeki yeşil sonuçlar gerçek ağ bölünmesi/iki cihaz kabulü değildir. Adadaki kayıt yaklaşımının çift tahsilatı önlediği sonucu çıkarılamaz.

## Güvenli test ortamı durumu

- Desktop/web testleri yerel Vitest'tir; sandbox ödeme sağlayıcısı veya SMTP sunucusuna bağlanan kabul testi çalıştırılmadı.

## Claude için başlangıç

3. API/IPC/veri sahipliği sözleşmeleri henüz dondurulmadı; C01/C02 tamamlanmadan UI tarafında endpoint, DTO veya IPC adı varsayılmamalıdır. Bu nedenle Claude'a şu an uygulanabilir frontend endpoint işi verilmemiştir.
4. Güvenli fixture verisi yalnız `.invalid` test kimlikleri ve izole test DB'siyle kullanılmalıdır. Mail/ödeme gerçek işlemi yoktur; `test_mode` olayı canlı hak üretemez.

## Q01 çıkışı


## Q01 takip kanıtı — 6 Kasım 2026


## Q01 takip kanıtı — POS fixture doğrulaması — 6 Kasım 2026

- `backend/src/db/acceptance_fixtures.rs` yalnız `#[cfg(test)]` altında derlenen POS kabul fixture'ı ekler. TEST_A ve TEST_B ayrı SQLite `:memory:` havuzlarında provision edilir; her birinde OWNER/MANAGER/CASHIER/WAITER/KITCHEN aktif personeli, pasif WAITER, Argon2id PHC PIN özeti, cihaz, 12500 cents ürün ve iki gerçek FIFO lotu bulunur.
- `reset_tenant()` yalnız TEST_A/TEST_B anahtarlarını kabul eder ve seçilen fixture havuzunu kapatıp yeniden kurar; dosya yolu almaz, disk DB'sine bağlanmaz ve audit satırlarını silmez. Test, A'yı yenilerken B'deki değişikliğin kaldığını ve üretim anahtarının reddini doğrular.
- `cargo test test_tenant_fixturelari_rolleri_fifo_partilerini_ve_secilen_resetini_korur` → 1 geçti.
- Tam tekrar `cargo test --lib` → 1206 geçti, 0 kaldı (83.30 sn). İlk baseline çalıştırmasındaki LAN testi bu çalıştırmada geçti. Önceki başarısızlık tarihsel başlangıç kanıtı olarak yukarıda korunuyor; kök neden veya kalıcı düzeltme sonucu çıkarılmadı.
- `cargo clippy --lib --tests -- -D warnings` geçti; `cargo fmt --check` geçti.
- Bu fixture henüz satış, vergi/KDV, parçalı tahsilat veya vardiya finans kayıtları seed etmez. C01 kararları olmadan finans beklenenleri varsayılmadı. Ayrıca bu DB'ler test sürecinin belleğinde geçicidir; ortak/kalıcı kabul DB'si değildir.

## Q01 kalan kabul kapıları


Q01'in güncel ölçütlerine göre başlangıç ve güvenli yerel fixture kanıtları kayıtlıdır. **Q01 tamamlandı; C01'e geçiş serbesttir.** Bu, aşağıdaki entegrasyon/staging kabul işlerinin tamamlandığı anlamına gelmez. Gerçek mail, ödeme, müşteri DB reseti veya production işlemi yapılmadı.
