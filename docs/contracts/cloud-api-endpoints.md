# Bulut API uç sözleşmesi

Planlanan `api/` (.NET + EF Core + SQL Server) servisinin gerçekleyeceği uçlar. İstemciler (masaüstü Rust çekirdeği, masaüstü arayüzü, mobil, web) bu uçları zaten çağırır; yeni API aynı yol, başlık ve gövdeleri sunarsa istemci değişikliği gerekmez. Bu belge önceki API'nin route işleyicileri ve istemci çağrılarından çıkarılmıştır. Canlı davranış testlerinin yerini tutmaz.

Genel kurallar: JSON alanları camelCase; tutarlar tamsayı kuruş; hata gövdesi `{code, message}` (eski bazı uçlarda yalnız `{message}`). İstemci karar için `code`, ekran için `message` kullanır. Tüm `/api/desktop/*` yanıtları `Cache-Control: no-store`. Adresler: `API_URL` (üretim `https://api.kasam360.com.tr`), `SITE_URL` (`https://kasam360.com.tr`). Site, aşağıdaki yolları aynı kaynaktan API'ye yönlendirir (`web/next.config.ts` rewrites): `/api/auth/*`, `/v1/tenants*`, `/api/support/*`, `/api/license`, `/api/desktop-link/*`, `/api/desktop/*`, `/public/menu/*`.

Kimlik türleri: **Oturum** = çerez tabanlı web oturumu (POST'ta `Origin` izinli listede olmalı). **Lisans anahtarı** = `Authorization: Bearer lk_…` + `x-device-id` (`^[A-Za-z0-9_-]{8,64}$`). Anahtar sahibi hesabın e-postası doğrulanmış olmalı.

## 1. Hesap (oturum, Better Auth uyumlu)

Çağıranlar: web (`web/src/lib/authApi.ts`, `/api/auth` göreli), masaüstü (`desktop/src/lib/webAccount.ts`, `SITE_URL/api/auth`, `credentials: omit`). İstemci yalnız `code` değerini Türkçe metne çevirir; `errors` (alan hataları) nesnesi varsa onu gösterir; 429 "çok fazla deneme"; 403 + masaüstünde e-posta doğrulanmamış sayılır.

| Yöntem | Yol | İstek gövdesi | Başarı yanıtı | Notlar |
|---|---|---|---|---|
| POST | `/api/auth/sign-up/email` | `name, businessName, email, phone, password, consent:boolean, callbackURL` | 200 `{user}` | doğrulama e-postası/OTP gönderir |
| POST | `/api/auth/sign-in/email` | `email, password` | 200 `{user:{name,email,businessName,phone,emailVerified…}}` | 403 `EMAIL_NOT_VERIFIED` |
| POST | `/api/auth/sign-in/social` | `provider:'google', callbackURL, errorCallbackURL` | `{url}` | Google; `PROVIDER_NOT_FOUND` kapalıysa |
| GET | `/api/auth/get-session` | - | `{user,session}` veya null | |
| POST | `/api/auth/sign-out` | - | 200 | |
| POST | `/api/auth/send-verification-email` | `email, callbackURL` | 200 | |
| POST | `/api/auth/email-otp/send-verification-otp` | `email, type` | 200 | masaüstü kurulum doğrulaması |
| POST | `/api/auth/email-otp/verify-email` | `email, otp` | 200 | `INVALID_OTP`, `OTP_EXPIRED`, `TOO_MANY_ATTEMPTS` |
| POST | `/api/auth/request-password-reset`, `/reset-password` | `email, redirectTo` / `token, newPassword` | 200 | `INVALID_TOKEN` |
| POST | `/api/auth/email-otp/request-password-reset`, `/email-otp/reset-password` | `email` / `email, otp, password` | 200 | masaüstü |
| POST | `/api/auth/change-password` | `currentPassword, newPassword` | 200 | `INVALID_PASSWORD` |
| POST | `/api/auth/update-user` | `name, businessName, phone` | 200 | |
| POST | `/api/auth/delete-user` | `{password}` (parolasız hesapta `{}`) | 200 | |
| GET | `/api/auth/list-accounts` | - | `[{providerId}]` | |

Hata kodları: `INVALID_EMAIL_OR_PASSWORD, EMAIL_NOT_VERIFIED, INVALID_EMAIL, PASSWORD_TOO_SHORT (min 8), PASSWORD_TOO_LONG (max 128), INVALID_PASSWORD, INVALID_TOKEN, PROVIDER_NOT_FOUND, INVALID_OTP, OTP_EXPIRED, TOO_MANY_ATTEMPTS`.

## 2. Masaüstü cihaz bağlama (Google ve parola)

Çağıran: `backend/src/commands/license_commands.rs`, `account_commands.rs`, `desktop/src/features/{auth,license,setup}`.

| Yöntem | Yol | Kimlik | İstek | Yanıt |
|---|---|---|---|---|
| GET | `/api/desktop-link/{code}/google` | tarayıcı; `code` 36 karakter UUID | - | 302 Google'a; durum çerezi tarayıcıda kalır. 400 geçersiz kod, 503 Google kapalı |
| GET | `/api/desktop-link/{code}/finish` | oturum + başlatılmış kod | - | HTML; sayfa `kasam360://google-done` adresine yönlenir. Oturum e-postası doğrulanmışsa sunucu lisans anahtarı üretir |
| GET | `/api/desktop-link/{code}` | yok (tek kullanımlık kod, TTL kısa) | - | 200 `{name,email,businessName,phone,licenseKey?}` bir kez okunur; 204 henüz yok / süresi doldu (istemci `LINK_PENDING` sayar, tekrar dener) |
| POST | `/api/desktop/license-key` | e-posta+parola gövdede | `{email,password}` (en çok 4 KiB; e-posta 254, parola 128) | 201 `{key:"lk_…"}`; 401/403 `{message}`; 422; 429 |

## 3. Lisans (V1, tek hesap) ve V2 (işletme + cihaz)

| Yöntem | Yol | Kimlik | Yanıt |
|---|---|---|---|
| GET | `/api/desktop/license` | lisans anahtarı + `x-device-id`, `x-device-name` | 200 `{token, claims:{v:1,product:'kasam360',sub,email,deviceId,validUntil,blocked,plan:{name,features,deviceLimit}\|null,issuedAt,graceHours:72}}` Ed25519 imzalı. 401 anahtar geçersiz (istemci anahtarı siler); 403 `{message,device?}` (`device` varsa cihaz reddi: limit dışı/kaldırıldı); diğer durumlar çevrimdışı sayılır |
| GET | `/api/license` | oturum + cihaz başlıkları | V1 ile aynı gövde (web). Şu an istemci çağrısı yok; isteğe bağlı |
| GET | `/api/desktop/tenants` | lisans anahtarı | 200 `{tenants:[{tenantId,name}]}` yalnız anahtar sahibinin aktif OWNER olduğu işletmeler (en çok 50) |
| POST | `/api/desktop/tenants/{tenantId}/activate` | lisans anahtarı + `x-device-id` | İstek tam `{tenantName,label,platform:'windows'}` (tenantName 1-120, label 1-80). 200 `{deviceId,tenantId,label,platform,status:'active',registeredAt,version}`. Tenant yoksa (aynı hesap için) atomik oluşturulur + OWNER üyelik. 403 `NO_ENTITLEMENT`, 409 `DEVICE_LIMIT`/`CONFLICT`, 404, 422 `INVALID_REQUEST`, 503 `UPSTREAM_UNAVAILABLE`. Aynı cihaz/tenant tekrarı idempotent |
| POST | `/api/desktop/tenants/{tenantId}/license/refresh` | lisans anahtarı + `x-device-id` | 200 `{claims:{version:2,keyId,tenantId,deviceId,productId,entitlementRevision,featureKeys[],issuedAt,refreshAfter,offlineUntil,paidUntil,mode:'active'}, signature}` (istemci gövdeyi `SignedTenantLicense` olarak saklar; imza claims'in JSON sırası korunarak Ed25519). Offline süre en çok 72 saat ve `paidUntil` sınırını aşmaz; yenileme aralığı en çok 24 saat. 401/403 (`NO_ENTITLEMENT`, `DEVICE_REVOKED`) saklı belgeyi geçersiz kılar; ağ/5xx son geçerli belgeyi korur |
| GET | `/api/desktop/tenants/{tenantId}/devices` | lisans anahtarı (+OWNER) | 200 `{tenantId,devices:[{deviceId,tenantId,label,platform,status:'active'\|'revoked',registeredAt,lastSeenAt,version}]}` |
| POST | `/api/desktop/tenants/{tenantId}/devices/{deviceId}/revoke` | lisans anahtarı (+OWNER) | 200 cihaz (`status:'revoked'`, artan `version`); 404; 409 `DEVICE_REVIEW_IN_PROGRESS` |

Lisans imzalama anahtarı sunucuda; istemci doğrulama için gömülü genel anahtar kullanır (`backend/src/services/license.rs`). Yeni API aynı Ed25519 anahtar çiftini ve JSON alan sırasını korumalıdır, aksi halde imza doğrulaması başarısız olur.

## 4. İşletme ve haklar (web oturumu)

Çağıran: `web/src/lib/tenantApi.ts`, `AccountPanel.tsx`, `TenantRightsPanel.tsx`.

| Yöntem | Yol | İstek | Yanıt |
|---|---|---|---|
| POST | `/v1/tenants` | `{businessName,country:'TR',currency:'TRY'\|'USD'\|'EUR',timeZone:'Europe/Istanbul'}` + `Idempotency-Key` (UUIDv4) | 201 `{tenant:{tenantId,name,country,currency,timeZone,status,version,createdAt},membership:{membershipId,userId,tenantId,role:'OWNER',status,version,createdAt}}`; tekrar 200 |
| GET | `/v1/tenants` | - | 200 `{tenants:[{tenant,membership}]}` |
| GET | `/v1/tenants/{tenantId}` | - | 200 `{tenant,membership}`; üyelik yoksa 404 `NOT_FOUND` |
| GET | `/v1/tenants/{tenantId}/entitlement` | - | 200 `{tenantId,productId,status:'active'\|'inactive'\|'conflict',source:'subscription'\|'manual'\|'none',packageId,packageVersion,featureKeys[],deviceLimit,validFrom,validUntil,revision}` |
| GET | `/v1/tenants/{tenantId}/devices` | - | `{tenantId,devices[]}` (bölüm 3 ile aynı) |
| POST | `/v1/tenants/{tenantId}/devices/{deviceId}/revoke` | - | cihaz; 404/409 |
| GET | `/v1/tenants/{tenantId}/sync/quarantine` | - | `{tenantId,pending:[{operationId,deviceId,…özet,reason,createdAt,receivedAt}]}` |
| POST | `/v1/tenants/{tenantId}/sync/quarantine/{operationId}/resolve` | `{decision:'accept'\|'reject',reason:3-300 karakter}` | karar sonucu; 409 çelişen karar, 403 `DEVICE_REVOKED` |
| PUT | `/v1/tenants/{tenantId}/commercial-link` | - | `{tenantId,linked:true}` (ticari kayıt bağı; yeni API'de abonelik modeli içinde yeniden tasarlanabilir) |
| POST | `/v1/tenants/{tenantId}/checkout-intents` | `{priceId}` + `Idempotency-Key` | 201 `{checkoutIntentId,tenantId,productId,packageId,packageVersion,priceId,status:'awaiting_provider'\|'completed'}`; ödeme sağlayıcısı henüz yok |

Yetki: aktif OWNER üyeliği; başka tenant varlığı `404` ile gizlenir. Oturum yoksa 401 `UNAUTHENTICATED`.

## 5. Paket kataloğu (herkese açık, sunucu tarafı çağrı)

| Yöntem | Yol | Yanıt |
|---|---|---|
| GET | `/v1/catalog?productId=kasam360` | 200 `{productId:'prd_…',revision:'sha256-<64 hex>',packages:[{packageId,packageVersion,productId,name,description(≤300),sortOrder,highlighted,featureKeys[],features:[{key,name,description(≤240)}],deviceLimit(1-999),status:'published',price:{priceId,amountCents,currency:'TRY'\|'USD'\|'EUR',interval:'month'\|'year',taxBehavior:'inclusive'\|'exclusive',version,effectiveAt}}]}`. Web gövdeyi `web/src/lib/catalogApi.ts` ile kesin doğrular (fazla/eksik alan reddedilir); hata veya şema uyumsuzluğunda "katalog alınamıyor" gösterilir |

Geçerli özellik anahtarları: `feat_kds, feat_qr_menu, feat_delivery, feat_caller_id, feat_table_order, feat_seat_split, feat_recipe_bom, feat_dynamic_pricing, feat_ledger_cari, feat_multi_branch, feat_loss_radar`.

## 6. Bulut eşitleme (masaüstü)

Çağıran: `backend/src/services/cloud_sync/`. Yol öneki `/api/desktop/sync/tenants/{tenantId}`; kimlik lisans anahtarı + `x-device-id`. İstemci yalnız kiracılı yolları kullanır (kiracısız V1 yolları gerekmez). Ayrıntı: `docs/cloud-sync.md`.

| Yöntem | Yol | İstek | Yanıt |
|---|---|---|---|
| POST | `.../push` | `{operations:[Operation]}` (en çok 4 MiB, 500 işlem, 10 000 satır değişikliği) | 200 `{tenantId,accepted:[{operationId,seq,duplicate}],lastSeq}`; 202 `SYNC_REVIEW_REQUIRED` (süresi dolmuş cihaz, kuyruğa alındı) |
| GET | `.../pull?after={seq}&limit={n≤500}` | - | 200 `{tenantId,operations:[{seq,operationId,tenantId,deviceId,actorId,actorRole,intentSha256,op,createdAt}],nextAfter,hasMore,lastSeq}` |
| GET | `.../snapshot?limit={n≤1000}[&asOf={seq}][&cursor={opak}]` | - | 200 `{tenantId,asOfSeq,rows:[{table,key,row}],next}` |
| POST | `.../release` | `{tenantId,originDeviceId,lastOperationId\|null,operationCount}` | 200 `{safeToWipe:true,lastSeq,serverCount}`; 409 `PENDING_OPERATIONS` |

`Operation`: `{operationId,tenantId,deviceId,actorId,actorRole,intentSha256,op:{domain:'CHANGES'\|'CARI'\|'SET_MEMBERS'\|'NOOP',body},createdAt}`; `RowChange`: `{table,action:'I'\|'U'\|'D',key:{kolon:değer},row}`. Aynı `operationId` aynı içerikle tekrar gelirse aynı `seq` ve `duplicate:true`; farklı içerikle 409 `OPERATION_CONFLICT`. 5xx, 408, 429 ve ağ hatası "geçici" sayılır ve aynı istek aynen yinelenir; diğer 4xx açık red sayılır.

İstemcinin ele aldığı hata kodları: `INVALID_DEVICE, INVALID_JSON (400); INVALID_KEY (401); EMAIL_NOT_VERIFIED, DEVICE_NOT_LICENSED, DEVICE_REVOKED, LICENSE_BLOCKED, LICENSE_INACTIVE, NEW_OPERATION_AFTER_EXPIRY, TENANT_MISMATCH (403); TENANT_TAKEN, OPERATION_CONFLICT, OPERATION_REJECTED, OPERATION_ALREADY_ACCEPTED, OPERATION_PENDING_REVIEW, CURSOR_AHEAD, PENDING_OPERATIONS (409); PAYLOAD_TOO_LARGE, TOO_MANY_OPERATIONS, TOO_MANY_CHANGES (413); INVALID_OPERATION, DUPLICATE_OPERATION, INVALID_QUERY, INVALID_RELEASE (422)`.

## 7. QR menü yayını ve herkese açık menü

Çağıran: `backend/src/services/qr_menu_publish/`, `web/src/lib/qrMenu.ts`. Ayrıntı: `docs/contracts/qr-menu.md`. Masaüstü kimliği = lisans anahtarı + `x-device-id`; `feat_qr_menu` hakkı yoksa 403 `FEATURE_NOT_ENTITLED`.

| Yöntem | Yol | İstek | Yanıt |
|---|---|---|---|
| PUT | `/api/desktop/tenants/{tenantId}/menu` | JSON `kasam360.qrmenu.v1` tam anlık görüntü (en çok 1 MiB; 100 kategori, 2000 ürün; `priceCents` tamsayı) | 200 `{tenantId,version,etag,changed,slug\|null,publicPath}`; 422 `INVALID_MENU`, `UNKNOWN_IMAGE` |
| GET | `/api/desktop/tenants/{tenantId}/menu/status` | - | 200 `{tenantId,slug,enabled,entitled,version,etag,publishedAt}` |
| PUT | `/api/desktop/tenants/{tenantId}/menu/images` | ham `image/webp` (≤1 572 864 bayt, kenar ≤1600) | 200 mevcut / 201 yeni `{key:<sha256>,size,width,height}`; 413 `PAYLOAD_TOO_LARGE`, 415/422 `UNSUPPORTED_IMAGE`/`INVALID_IMAGE`, 422 `IMAGE_QUOTA` (500), 503 `MEDIA_UNAVAILABLE` |
| GET | `/public/menu/{slug}` | yok | 200 `{schema,slug,name,version,publishedAt,currency,categories:[{id,name,sortOrder,products:[{id,name,description,priceCents,sortOrder,inStock,image}]}]}`; `ETag`/`If-None-Match` 304; slug yok/kapalı/yayın yok/hak yok hepsi aynı 404 `{code:'NOT_FOUND'}`; CORS `*` |
| GET | `/public/menu/{slug}/images/{sha256}.webp` | yok | `image/webp`, immutable önbellek; yalnız yayındaki görsel, aksi 404 |

İstemcinin Türkçe karşılığını verdiği kodlar: `INVALID_KEY, EMAIL_NOT_VERIFIED, INVALID_DEVICE, DEVICE_NOT_LICENSED, DEVICE_REVOKED, LICENSE_BLOCKED, LICENSE_INACTIVE, FEATURE_NOT_ENTITLED, UPSTREAM_UNAVAILABLE, INVALID_MENU, UNKNOWN_IMAGE, PAYLOAD_TOO_LARGE, UNSUPPORTED_IMAGE, INVALID_IMAGE, IMAGE_QUOTA, MEDIA_UNAVAILABLE`. Slug yalnız yönetim tarafından atanır (istemcide slug yazan uç yoktur); atama iç yönetim işidir ve bu sözleşmenin dışındadır.

## 8. Destek köprüsü (web oturumu)

Çağıran: `web/src/components/account/SupportPanel.tsx` (`/api/support{path}`). Hata gövdesi `{message}`; yazma isteği `Idempotency-Key` ve izinli `Origin` ister.

| Yöntem | Yol | İstek | Yanıt |
|---|---|---|---|
| GET | `/api/support` | - | `[{id,title,closed}]` |
| POST | `/api/support` | `{title,body}` | 201 `{id}`; 422 |
| GET | `/api/support/{ticket}` | - | `{id,title,body,closed,messages:[{id,source,body}]}`; 404 |
| POST | `/api/support/{ticket}` | `{body}` | güncel talep; 404, 409 kapalı, 403 erişim kapalı |

İstek gövdesi en çok 24 KiB. Bu bölüm isteğe bağlıdır; uygulanmazsa web destek paneli hata gösterir.

## 9. Diğer

| Yöntem | Yol | Yanıt |
|---|---|---|
| GET | `/health` | 200 `{ok:true}` |
| GET | `/version` | sürüm bilgisi (site/CI kullanır) |

Masaüstü otomatik güncelleme API'ye bağlı değildir: Tauri updater GitHub Releases `latest.json` adresini okur (`backend/tauri.conf.json`).
