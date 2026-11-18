import * as THREE from 'three';

// Sahne renkleri sayfanın semantik jetonlarından okunur; tema değişince yeniden okunur.
export type ScenePalette = {
  base: THREE.Color;
  floor: THREE.Color;
  wall: THREE.Color;
  furniture: THREE.Color;
  edge: THREE.Color;
  action: THREE.Color;
  warn: THREE.Color;
  ok: THREE.Color;
  text: THREE.Color;
  dark: boolean;
};

export function readPalette(): ScenePalette {
  const root = document.documentElement;
  const css = getComputedStyle(document.querySelector('.dm') ?? root);
  const token = (name: string, fallback: string) => new THREE.Color(css.getPropertyValue(name).trim() || fallback);
  const dark = root.dataset.theme === 'dark';
  const base = token('--dm-base', '#EDF2F1');
  const surface = token('--dm-surface', '#FFFFFF');
  const line = token('--dm-line', '#D3DEDD');
  return {
    base,
    floor: surface.clone().lerp(base, dark ? 0.2 : 0.5),
    wall: surface.clone().lerp(line, 0.5),
    furniture: token('--dm-hover', '#E1E9E8'),
    edge: token('--dm-edge', '#78908C'),
    action: token('--dm-action', '#0A6B68'),
    warn: token('--dm-warn', '#8A5A00'),
    ok: token('--dm-ok', '#1B6B3A'),
    text: token('--dm-text', '#14211F'),
    dark,
  };
}
