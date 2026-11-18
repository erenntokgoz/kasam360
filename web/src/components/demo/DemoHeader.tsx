'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

const NAV = [
  { href: '#salon', label: 'Özellikler' },
  { href: '#fiyat', label: 'Fiyat' },
  { href: '#sss', label: 'Sorular' },
  { href: '#indir', label: 'İndir' },
];

// Tema seçimi ana sitenin kayıt anahtarını kullanır; sayfa yenilenince aynı tema açılır.
function toggleTheme(): void {
  const root = document.documentElement;
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try {
    localStorage.setItem('k360-theme', next);
  } catch {
    // Depolama kapalıysa tema yalnız bu oturumda kalır.
  }
}

export function DemoHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="dm-header">
      <div className="dm-pill">
        <Link href="/demo" className="dm-logo" aria-label="KASAM360 ana sayfa">
          <Image className="dm-logo-dark" src="/logo/kasam360-ikon-kucuk-koyu-zemin.svg" alt="" width={28} height={28} priority />
          <Image className="dm-logo-light" src="/logo/kasam360-ikon-kucuk-renkli.svg" alt="" width={28} height={28} priority />
          <span>KASAM360</span>
        </Link>
        <nav className={open ? 'dm-nav is-open' : 'dm-nav'} aria-label="Ana menü">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)}>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="dm-actions">
          <button type="button" className="dm-icon-btn" onClick={toggleTheme} aria-label="Temayı değiştir">
            <svg className="dm-ico-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" /></svg>
            <svg className="dm-ico-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" /></svg>
          </button>
          <Link href="/giris" className="dm-link-btn dm-hide-sm">Giriş</Link>
          <Link href="/kayit" className="dm-btn dm-btn-primary dm-hide-xs">Ücretsiz dene</Link>
          <button type="button" className="dm-icon-btn dm-menu-btn" aria-expanded={open} aria-label="Menüyü aç" onClick={() => setOpen((v) => !v)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
        </div>
      </div>
    </header>
  );
}
