import type { Metadata } from 'next';
import { Familjen_Grotesk } from 'next/font/google';
import { ClosingSection, DevicesSection, OrnekFooter } from '@/components/ornek/ClosingSections';
import { OrnekExperience } from '@/components/ornek/OrnekExperience';
import { SiteBar } from '@/components/ornek/SiteBar';
import './ornek.css';

// Tek yazı ailesi: dar, sıkı bir grotesk. Fiş ve ekran dilinden gelir; Türkçe harflerin tamamını taşır.
const familjen = Familjen_Grotesk({ subsets: ['latin', 'latin-ext'], variable: '--font-ornek', display: 'swap' });

export const metadata: Metadata = {
  title: 'İnternet gitse de adisyon kesilmez',
  description: 'Restoran, kafe ve bar için internetsiz de çalışan kasa, mutfak ekranı, paket servis ve stok yazılımı.',
  robots: { index: false },
};

// Kayıtlı tema yoksa cihazın tercihi izlenir. Boyamadan önce çalışır; sayfa yanlış temada yanıp sönmez.
const themeFromDevice =
  "try{if(!localStorage.getItem('k360-theme')&&matchMedia('(prefers-color-scheme: dark)').matches){document.documentElement.dataset.theme='dark'}}catch(e){}";

export default function OrnekPage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: themeFromDevice }} />
      <div className={`o-root ${familjen.variable}`}>
        <a href="#o-main" className="o-skip">İçeriğe geç</a>
        <SiteBar />
        <main id="o-main">
          <OrnekExperience />
          <DevicesSection />
          <ClosingSection />
        </main>
        <OrnekFooter />
      </div>
    </>
  );
}
