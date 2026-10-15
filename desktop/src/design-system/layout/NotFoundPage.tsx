/**
 * NotFoundPage.tsx — 404 ekranı (kapalı bayrak / yetkisiz erişim buraya düşer, §8)
 */

export function NotFoundPage(): JSX.Element {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="text-center">
        <h1 className="text-title-2 text-text-primary">Sayfa bulunamadı</h1>
        <p className="mt-2 text-subheadline text-text-secondary">
          Bu ekran mevcut değil veya erişim yetkiniz yok.
        </p>
      </div>
    </main>
  );
}