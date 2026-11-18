import type { Metadata } from 'next';
import { Archivo } from 'next/font/google';
import type { ReactNode } from 'react';
import './demo.css';
import './demoParts.css';

// Masaüstü uygulamayla aynı yazı ailesi; derlemede siteye gömülür.
const archivo = Archivo({ subsets: ['latin', 'latin-ext'], variable: '--font-archivo', axes: ['wdth'] });

export const metadata: Metadata = {
  title: 'KASAM360 tanıtım taslağı',
  description: 'İnternet kopsa da çalışan restoran kasa programı. Yeni tasarım taslağı.',
  robots: { index: false, follow: false },
};

export default function DemoLayout({ children }: { children: ReactNode }) {
  return <div className={`dm ${archivo.variable}`}>{children}</div>;
}
