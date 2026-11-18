'use client';

import { useEffect, useRef } from 'react';
import { startDemoScene } from '@/lib/demo/startDemoScene';
import { startEffects, watchPhases } from '@/lib/demo/effects';

// Üç boyutlu sahne ve kaydırma efektleri yalnız tarayıcıda kurulur. WebGL açılamazsa tuval gizlenir, içerik aynen çalışır.
export default function DemoStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current;
    let scene: ReturnType<typeof startDemoScene> = null;
    if (canvas) {
      try {
        scene = startDemoScene(canvas, reduce);
      } catch {
        scene = null;
      }
      if (!scene) canvas.style.display = 'none';
    }
    const stopPhases = scene ? watchPhases(scene.setPhase) : () => undefined;
    const stopEffects = startEffects(reduce);
    return () => {
      stopEffects();
      stopPhases();
      scene?.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="dm-scene" aria-hidden="true" />;
}
