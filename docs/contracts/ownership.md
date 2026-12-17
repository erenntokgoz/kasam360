# Veri sahipliği ve yetki sınırları

Durum: hedef sahiplik tablosu; bulut tarafı planlanan .NET + EF Core + SQL Server API ile kurulacaktır (`docs/contracts/cloud-api-endpoints.md`). Gözlenen bugünkü farklar uygulanmış karar değildir.

| Veri kümesi | Hedef tek yazma otoritesi | Bulut API | Yerel Rust/SQLite |
|---|---|---|---|
| Hesap, doğrulama, Google bağlantısı, web oturumu | Bulut API hesap veritabanı | Kimlik doğrular ve hesap kayıtlarını yazar | Web hesabı değildir; personel PIN'i tutar |
| Tenant kimliği ve web üyeliği | Bulut API | Üyelik ve tenant kapsamını doğrular | Aynı tenantId'yi taşır; yerel OWNER/personel ayrı kalır |
| Ürün, paket sürümü, fiyat, abonelik ve entitlement | Bulut API | Ticari asıl kayıt; audit ile yazar | İmzalı lisans/hakları doğrular, ticari kayıt düzenlemez |
| Cihaz tahsisi, limit ve iptal | Bulut API | Tahsis/iptal asıl kaydı | Cihaza imzalı lisansı ve yerel durumu uygular |
| Sipariş, tahsilat, stok lotu, vardiya, cari/audit | İşletmenin kayıtlı yerel işlem otoritesi | Şifreli bulut aktarımını ve yedeği taşır; finans satırını yazmaz | Yerel SQLite transaction'ı ve append-only audit asıl kayıt |
| Personel, Argon2id PIN PHC, yerel rol/aktiflik | İşletmenin yerel işlem otoritesi | Hangi web hesabının hangi tenant üyesi olduğunu doğrular; PHC döndürmez | Personel yetki ve PIN verisinin tek sahibi |
| Destek ticket ve müşteri mesajı | Bulut API | Hesap/tenant yetkisi doğrular; ticket ve müşteri mesajı sahibi | Gizli yerel veri gönderilmez; izinli tanılama bağlamı |
| Tenant/cihaz sync kaydı | Kayıtlı yazıcı cihaz; bulut replika | İletilen operationId/tenant kapsamını doğrular, replika saklar | Yerel işlem günlüğü; offline kayıt kaybolmaz |

## Gözlenen ilkeler

- Bir hesap birden fazla tenant'a, bir tenant birden fazla OWNER üyeliğine sahip olabilir; sync yetkisi tenant eşitliği ve cihaz lisansıyla uygulanır.
- E-posta tenant eşlemesinde anahtar değildir. Ödeme webhook'u signature + environment + replay kontrolü olmadan hak veremez. Test olayı canlı entitlement oluşturamaz.
- Offline lease yalnız doğrulanmış son lease'in son tarihini korur; cache'ten yeni 72 saatlik süre türetilemez. LAN ada yazması finansal tek otorite kanıtı sayılmaz.

## Yetki kararları

1. Her tenant okuma/yazma çağrısı sunucu tarafında oturum/üyelik/rol ve kaynak tenant ilişkisini doğrular. İstemciden gelen `role`, `tenantId`, feature veya lisans iddiası tek başına grant değildir.
2. MASTER platform rolüdür; POS, kasa ve KDS komutlarına girmez. Platform rolleri işletme POS personelinden ayrıdır.
3. Web OWNER üyeliği ödeme/abonelik/cihaz yönetimine yetki verir; otomatik yerel OWNER PIN oturumu veya ikinci personel kaydı yaratmaz.
4. Cihaz senkronizasyonu işletme verisini replike eder; hesap kimlik verisini/personel PHC'yi genel HTTP cevabına veya loga çıkarmaz.
5. Audit defteri eklemelidir. Yeni düzeltme yeni olay/satır üretir; `UPDATE`/`DELETE` ile geçmiş değiştirilmez.
