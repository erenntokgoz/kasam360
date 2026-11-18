import * as THREE from 'three';
import type { ScenePalette } from './sceneTokens';

export type TableState = 'empty' | 'occupied' | 'kitchen' | 'paid';
const ORDER: TableState[] = ['empty', 'occupied', 'kitchen', 'paid'];

export type TableUnit = {
  state: TableState;
  mat: THREE.MeshStandardMaterial;
  mark: THREE.Mesh;
  markMat: THREE.MeshStandardMaterial;
  // 0..1: durum değişiminde renk geçişi ve işaretin yükselmesi
  blend: number;
  from: THREE.Color;
};

export function stateColor(p: ScenePalette, s: TableState): THREE.Color {
  if (s === 'occupied') return p.action;
  if (s === 'kitchen') return p.warn;
  if (s === 'paid') return p.ok;
  return p.edge;
}

// Başlangıç dağılımı sabit; böylece azaltılmış harekette de sahne anlamlı görünür.
const SEED: TableState[] = [
  'occupied', 'empty', 'kitchen', 'paid',
  'empty', 'occupied', 'occupied', 'empty',
  'kitchen', 'empty', 'paid', 'occupied',
  'empty', 'occupied', 'empty', 'kitchen',
];

function applyMark(t: TableUnit, p: ScenePalette): void {
  t.markMat.color.copy(stateColor(p, t.state));
  t.mark.visible = t.state !== 'empty';
}

export function seedStates(tables: TableUnit[], p: ScenePalette): void {
  tables.forEach((t, i) => {
    t.state = SEED[i % SEED.length];
    t.mat.color.copy(stateColor(p, t.state));
    t.from.copy(t.mat.color);
    t.blend = 1;
    applyMark(t, p);
    t.mark.position.y = t.state === 'empty' ? 0.95 : 1.3;
  });
}

// Her adımda tek masa bir sonraki duruma geçer: boş, oturdu, mutfakta, ödendi, boş.
export function advanceTable(tables: TableUnit[], p: ScenePalette, pick: number): void {
  const t = tables[pick % tables.length];
  const next = ORDER[(ORDER.indexOf(t.state) + 1) % ORDER.length];
  t.from.copy(t.mat.color);
  t.state = next;
  t.blend = 0;
  applyMark(t, p);
}

export function tickBlend(tables: TableUnit[], p: ScenePalette, dt: number): void {
  for (const t of tables) {
    if (t.blend < 1) t.blend = Math.min(1, t.blend + dt * 2.2);
    t.mat.color.copy(t.from).lerp(stateColor(p, t.state), t.blend);
    t.mark.position.y = 0.95 + (t.state === 'empty' ? 0 : 0.35 * t.blend);
  }
}

export function recolor(tables: TableUnit[], p: ScenePalette): void {
  for (const t of tables) {
    t.from.copy(stateColor(p, t.state));
    t.mat.color.copy(t.from);
    t.blend = 1;
    t.markMat.color.copy(t.from);
  }
}
