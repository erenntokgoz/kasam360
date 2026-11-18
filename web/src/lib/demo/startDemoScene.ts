import * as THREE from 'three';
import { applyShift, CameraRig } from './sceneCamera';
import { advanceTable, recolor, seedStates, tickBlend } from './sceneStatus';
import { readPalette } from './sceneTokens';
import { buildWorld } from './sceneWorld';

export type DemoScene = { setPhase: (index: number) => void; dispose: () => void };

// Düşük güç: dar ekran veya az çekirdek. Gölge ve kenar yumuşatma kapanır, piksel oranı sınırlanır.
export function isLowPower(): boolean {
  return window.innerWidth < 860 || (navigator.hardwareConcurrency || 8) <= 4;
}

function webglAvailable(): boolean {
  try {
    const probe = document.createElement('canvas');
    return Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
  } catch {
    return false;
  }
}

// WebGL yoksa null döner; çağıran tuvali gizler ve içerik olduğu gibi çalışır.
export function startDemoScene(canvas: HTMLCanvasElement, reduce: boolean): DemoScene | null {
  if (!webglAvailable()) return null;
  const low = isLowPower();
  const shadows = !low;
  let palette = readPalette();

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, powerPreference: 'high-performance' });
  renderer.setPixelRatio(low ? Math.min(window.devicePixelRatio || 1, 1.25) : Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(palette.base);
  if (shadows) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 120);
  const rig = new CameraRig(camera);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x8aa09d, palette.dark ? 0.32 : 1.0);
  const sun = new THREE.DirectionalLight(0xffffff, palette.dark ? 0.55 : 1.9);
  sun.position.set(-8, 18, 12);
  if (shadows) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const cam = sun.shadow.camera;
    cam.left = -22; cam.right = 22; cam.top = 16; cam.bottom = -16; cam.near = 4; cam.far = 60;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.04;
  }
  scene.add(hemi, sun);

  const world = buildWorld(palette, shadows);
  scene.add(world.group);
  seedStates(world.tables, palette);

  let width = 1;
  let height = 1;
  let shift = rig.step(1);
  const resize = () => {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    applyShift(camera, width, height, shift);
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  const render = () => {
    applyShift(camera, width, height, shift);
    renderer.render(scene, camera);
  };

  const applyTheme = () => {
    palette = readPalette();
    renderer.setClearColor(palette.base);
    hemi.intensity = palette.dark ? 0.32 : 1.0;
    sun.intensity = palette.dark ? 0.55 : 1.9;
    world.paint(palette);
    recolor(world.tables, palette);
    if (reduce) render();
  };
  const themeObserver = new MutationObserver(applyTheme);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  let raf = 0;
  let last = performance.now();
  let acc = 0;
  let visible = true;
  const onVisibility = () => {
    visible = document.visibilityState === 'visible';
    if (visible && !reduce && raf === 0) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  document.addEventListener('visibilitychange', onVisibility);

  function frame(now: number) {
    raf = 0;
    if (!visible) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    shift = rig.step(1 - Math.exp(-dt * 2.6));
    // Her 1,4 saniyede bir masa durum değiştirir; sahne canlı kalır.
    acc += dt;
    if (acc > 1.4) {
      acc = 0;
      advanceTable(world.tables, palette, Math.floor(Math.random() * world.tables.length));
    }
    tickBlend(world.tables, palette, dt);
    render();
    raf = requestAnimationFrame(frame);
  }

  if (reduce) {
    // Hareket kapalıyken kare yalnız gerektiğinde çizilir; yeniden boyutlandırmada da yenilenir.
    window.addEventListener('resize', render);
    render();
  } else {
    raf = requestAnimationFrame(frame);
  }

  return {
    setPhase: (index) => {
      rig.setPhase(index, reduce);
      if (reduce) {
        shift = rig.step(1);
        render();
      }
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      raf = -1;
      window.removeEventListener('resize', resize);
      window.removeEventListener('resize', render);
      document.removeEventListener('visibilitychange', onVisibility);
      themeObserver.disconnect();
      world.dispose();
      renderer.dispose();
    },
  };
}
