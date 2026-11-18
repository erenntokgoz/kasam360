'use client';
// Sayfanın etkileşimli gövdesi: yapışkan maket sahnesi, açılış metni, kumanda ve kaydırma durakları.
// Sahne kodu (three) ayrı parçada ve yalnızca WebGL varsa yüklenir; zayıf cihaz ilk boyamada bunu indirmez.
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { readDeviceProfile } from '@/lib/ornek/deviceProfile';
import { FloorStore } from '@/lib/ornek/floorStore';
import { STATIONS, type StationId } from '@/lib/ornek/stations';
import { ControlPanel } from './ControlPanel';
import { FloorPlanFallback } from './FloorPlanFallback';
import type { MaquetteScene } from './scene/MaquetteScene';

gsap.registerPlugin(useGSAP, ScrollTrigger);

type StageMode = 'pending' | 'scene' | 'plan';

export function OrnekExperience() {
  const [store] = useState(() => new FloorStore());
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  const [mode, setMode] = useState<StageMode>('pending');
  const [station, setStation] = useState<StationId>('hero');
  const [reducedMotion, setReducedMotion] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<MaquetteScene | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const profile = readDeviceProfile();
    setReducedMotion(profile.reducedMotion);
    const canvas = canvasRef.current;
    if (!profile.webgl || !canvas) {
      setMode('plan');
      return;
    }
    let cancelled = false;
    import('./scene/MaquetteScene')
      .then(({ MaquetteScene: Scene }) => {
        if (cancelled) return;
        sceneRef.current = new Scene(canvas, store, {
          lowPower: profile.lowPower,
          reducedMotion: profile.reducedMotion,
          onFail: () => {
            sceneRef.current?.dispose();
            sceneRef.current = null;
            setMode('plan');
          },
        });
        setMode('scene');
      })
      .catch(() => {
        if (!cancelled) setMode('plan');
      });
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [store]);

  useEffect(() => () => store.dispose(), [store]);

  // Metin sahnenin bir yanını kapatır: geniş ekranda sol sütun, dar ekranda alt kart. Maket açık kalan yere kayar.
  useEffect(() => {
    if (mode !== 'scene') return;
    const update = () => {
      const wide = window.innerWidth >= 960;
      const x = wide ? Math.round(Math.min(380, window.innerWidth * 0.25)) : 0;
      // Açılışta dar ekranda metin üstte, kumanda altta: maket ortada kalır. Duraklarda kart altta olduğu için yukarı kayar.
      const y = wide ? 0 : Math.round(window.innerHeight * (station === 'hero' ? -0.06 : 0.17));
      sceneRef.current?.setInset(x, y);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [mode, station]);

  useEffect(() => {
    sceneRef.current?.setStation(station);
  }, [station, mode]);

  useGSAP(
    () => {
      const steps = gsap.utils.toArray<HTMLElement>('[data-station]');
      steps.forEach((step) => {
        const id = step.dataset.station as StationId;
        ScrollTrigger.create({
          trigger: step,
          start: 'top 62%',
          end: 'bottom 62%',
          onToggle: (self) => {
            if (self.isActive) setStation(id);
          },
        });
      });
    },
    { scope: rootRef },
  );

  const toggleOnline = () => store.setOnline(!snapshot.online, reducedMotion);
  const advance = (tableId: string) => store.advanceTable(tableId);

  return (
    <div className="o-stage-wrap" ref={rootRef}>
      <div className="o-stage" data-mode={mode}>
        <canvas
          ref={canvasRef}
          className="o-canvas"
          role="img"
          aria-label="Restoranın üç boyutlu maketi: salon, mutfak, kasa, depo ve sokak. Masalara dokunarak sipariş verilebilir."
        />
        {mode === 'plan' && <FloorPlanFallback snapshot={snapshot} station={station} onAdvanceTable={advance} />}
      </div>

      <section className="o-hero" data-station="hero" aria-labelledby="o-hero-title">
        <div className="o-hero-copy">
          <h1 id="o-hero-title">İnternet gitse de adisyon kesilmez.</h1>
          <p className="o-lede">
            Restoran, kafe ve bar için kasa, mutfak ve depo yazılımı. Her kayıt önce dükkândaki bilgisayara yazılır;
            bağlantı gelince buluta geçer.
          </p>
          <div className="o-actions">
            <Link href="/kayit" className="o-button">Ücretsiz dene</Link>
            <Link href="/ozellikler" className="o-button o-button-quiet">Tüm özellikler</Link>
          </div>
        </div>
        <ControlPanel snapshot={snapshot} onToggleOnline={toggleOnline} onAdvanceTable={advance} />
      </section>

      <div className="o-journey">
        {STATIONS.map((item) => (
          <section
            key={item.id}
            className="o-step"
            data-station={item.id}
            data-active={station === item.id}
            aria-labelledby={`o-step-${item.id}`}
          >
            <div className="o-step-card">
              <h2 id={`o-step-${item.id}`}>{item.title}</h2>
              <p>{item.body}</p>
              <ul>
                {item.facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
