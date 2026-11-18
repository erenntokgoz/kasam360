import Link from 'next/link';
import { DemoHeader } from '@/components/demo/DemoHeader';
import { DemoLower } from '@/components/demo/DemoLower';
import { DemoStageLoader } from '@/components/demo/DemoStageLoader';
import { DemoSteps } from '@/components/demo/DemoSteps';

export default function DemoPage() {
  return (
    <>
      <DemoStageLoader />
      <a href="#icerik" className="dm-skip">İçeriğe geç</a>
      <DemoHeader />
      <main id="icerik" tabIndex={-1}>
        <section data-phase="0" className="dm-hero" aria-labelledby="hero-h">
          <div className="dm-hero-box">
          <h1 id="hero-h">
            <span className="dm-mask"><span data-fx="line">İnternet kopsa da</span></span>
            <span className="dm-mask"><span data-fx="line">satış durmaz.</span></span>
          </h1>
          <p className="dm-hero-p" data-fx="hero-rest">Salon, mutfak ve kasa tek programda. Kayıtlar önce cihazınıza yazılır, bağlantı gelince eşitlenir.</p>
          <div className="dm-hero-cta" data-fx="hero-rest">
            <Link href="/kayit" className="dm-btn dm-btn-primary dm-btn-lg">Ücretsiz dene</Link>
            <a href="#salon" className="dm-btn dm-btn-ghost dm-btn-lg">Nasıl çalışır</a>
          </div>
          </div>
        </section>
        <DemoSteps />
        <DemoLower />
      </main>
    </>
  );
}
