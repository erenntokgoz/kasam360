'use client';
// Üst çubuk. Tema seçimi sitenin geri kalanıyla aynı anahtara yazılır; ziyaretçi başka sayfaya geçince seçim korunur.
import Link from 'next/link';
import { useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

export function SiteBar() {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  }, []);

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('k360-theme', next);
    } catch {
      // Gizli pencerede kayıt yapılamayabilir; seçim yalnızca bu sayfa için geçerli kalır.
    }
    setTheme(next);
  };

  return (
    <header className="o-bar">
      <Link href="/" className="o-brand" aria-label="KASAM360 ana sayfa">
        <svg viewBox="0 0 28 28" aria-hidden="true" className="o-brand-mark">
          <rect x="3" y="3" width="22" height="22" rx="5" fill="none" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="14" cy="14" r="4.2" fill="currentColor" />
        </svg>
        <span>KASAM360</span>
      </Link>
      <nav className="o-bar-nav" aria-label="Site">
        <button
          type="button"
          className="o-icon-button"
          aria-pressed={theme === 'dark'}
          aria-label="Koyu tema"
          onClick={toggle}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {theme === 'dark' ? (
              <path d="M12 4v2M12 18v2M4 12h2M18 12h2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            ) : (
              <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            )}
          </svg>
        </button>
        <Link href="/giris" className="o-link-button">Giriş</Link>
        <Link href="/kayit" className="o-button o-button-small">Ücretsiz dene</Link>
      </nav>
    </header>
  );
}
