'use client';

import dynamic from 'next/dynamic';

// Three.js paketi ilk HTML'e girmesin diye sahne tarayıcıda ayrı parça olarak yüklenir.
const DemoStage = dynamic(() => import('./DemoStage'), { ssr: false });

export function DemoStageLoader() {
  return <DemoStage />;
}
