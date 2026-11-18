import * as THREE from 'three';
import type { ScenePalette } from './sceneTokens';
import type { TableUnit } from './sceneStatus';

// Düşük çokgenli restoran zemini. Sahne yalnız süstür; sayfa metninden bağımsızdır.
export type World = {
  group: THREE.Group;
  tables: TableUnit[];
  // Tema değişince yeniden boyanan statik malzemeler
  paint: (p: ScenePalette) => void;
  dispose: () => void;
};

type Paintable = { mat: THREE.MeshStandardMaterial; pick: (p: ScenePalette) => THREE.Color };

export function buildWorld(p: ScenePalette, shadows: boolean): World {
  const group = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const paintables: Paintable[] = [];

  const material = (pick: (q: ScenePalette) => THREE.Color, rough = 0.85, emissive = 0): THREE.MeshStandardMaterial => {
    const mat = new THREE.MeshStandardMaterial({ color: pick(p).clone(), roughness: rough, metalness: 0, flatShading: true });
    if (emissive > 0) {
      mat.emissive = pick(p).clone();
      mat.emissiveIntensity = emissive;
    }
    mats.push(mat);
    paintables.push({ mat, pick });
    return mat;
  };

  const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = group): THREE.Mesh => {
    const geo = new THREE.BoxGeometry(w, h, d);
    geos.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y + h / 2, z);
    mesh.castShadow = shadows;
    mesh.receiveShadow = shadows;
    parent.add(mesh);
    return mesh;
  };

  const floorMat = material((q) => q.floor, 0.95);
  const wallMat = material((q) => q.wall, 0.9);
  const woodMat = material((q) => q.furniture, 0.8);
  const edgeMat = material((q) => q.edge, 0.7);
  const actionMat = material((q) => q.action, 0.5);
  const textMat = material((q) => q.text, 0.6);

  // Zemin ve iki duvar
  box(28, 0.3, 18, floorMat, 1, -0.3, 0).receiveShadow = shadows;
  box(28, 4.5, 0.3, wallMat, 1, 0, -8.15);
  box(0.3, 4.5, 18, wallMat, 15.15, 0, 0);

  // 16 masa: yuvarlak üst, ayak ve dört sandalye. Üst yüzey durum rengini taşır.
  const tables: TableUnit[] = [];
  const xs = [-9, -5.5, -2, 1.5];
  const zs = [-4.5, -1.5, 1.5, 4.5];
  const topGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.14, 10);
  const legGeo = new THREE.CylinderGeometry(0.12, 0.16, 0.7, 6);
  const markGeo = new THREE.ConeGeometry(0.2, 0.34, 4);
  geos.push(topGeo, legGeo, markGeo);
  for (const z of zs) {
    for (const x of xs) {
      const topMat = new THREE.MeshStandardMaterial({ color: p.edge.clone(), roughness: 0.6, metalness: 0, flatShading: true });
      const markMat = new THREE.MeshStandardMaterial({ color: p.edge.clone(), roughness: 0.4, metalness: 0, flatShading: true, emissive: p.edge.clone(), emissiveIntensity: 0.25 });
      mats.push(topMat, markMat);
      const top = new THREE.Mesh(topGeo, topMat);
      top.position.set(x, 0.77, z);
      top.castShadow = shadows;
      top.receiveShadow = shadows;
      const leg = new THREE.Mesh(legGeo, woodMat);
      leg.position.set(x, 0.35, z);
      leg.castShadow = shadows;
      const mark = new THREE.Mesh(markGeo, markMat);
      mark.rotation.x = Math.PI;
      mark.position.set(x, 0.95, z);
      group.add(top, leg, mark);
      for (const [dx, dz] of [[1.35, 0], [-1.35, 0], [0, 1.35], [0, -1.35]] as const) {
        box(0.6, 0.12, 0.6, woodMat, x + dx, 0.42, z + dz);
        box(0.6, 0.55, 0.1, woodMat, x + dx, 0.54, z + dz + (dz === 0 ? 0 : dz > 0 ? 0.25 : -0.25));
      }
      tables.push({ state: 'empty', mat: topMat, mark, markMat, blend: 1, from: p.edge.clone() });
    }
  }

  // Mutfak pasosu: uzun tezgah, ısıtma çubuğu, fiş rayı ve fişler
  box(4.6, 1.1, 1.2, edgeMat, 10.5, 0, -5.4);
  box(4.8, 0.12, 1.4, woodMat, 10.5, 1.1, -5.4);
  box(4.4, 0.08, 0.1, material((q) => q.warn, 0.4, 0.9), 10.5, 2.1, -5.6);
  box(0.1, 1.0, 0.1, edgeMat, 8.4, 1.2, -5.6);
  box(0.1, 1.0, 0.1, edgeMat, 12.6, 1.2, -5.6);
  box(4.4, 0.06, 0.06, edgeMat, 10.5, 2.0, -6.0);
  for (let i = 0; i < 5; i++) box(0.5, 0.7, 0.04, woodMat, 8.8 + i * 0.85, 1.25, -6.0);
  box(3.6, 1.6, 1.0, textMat, 10.5, 0, -7.4);

  // Kasa tezgahı: terminal ve ekran
  box(4.2, 1.0, 1.3, edgeMat, 10.5, 0, 4.8);
  box(4.4, 0.12, 1.5, woodMat, 10.5, 1.0, 4.8);
  box(1.0, 0.1, 0.8, textMat, 9.6, 1.12, 4.7);
  const screen = box(0.95, 0.65, 0.08, actionMat, 9.6, 1.5, 4.45);
  screen.rotation.x = -0.25;
  box(0.7, 0.18, 0.5, textMat, 11.4, 1.12, 4.8);

  // Stok rafı: sağ duvar boyunca üç kat, kutular
  const shelfZ = [-2.2, 1.4];
  for (const z of shelfZ) {
    box(0.9, 3.4, 0.12, edgeMat, 14.4, 0, z - 1.5);
    box(0.9, 3.4, 0.12, edgeMat, 14.4, 0, z + 1.5);
    for (let level = 0; level < 3; level++) {
      box(0.9, 0.1, 3.1, woodMat, 14.4, 0.6 + level * 1.05, z);
      for (let k = 0; k < 4; k++) {
        const h = 0.35 + ((k + level) % 3) * 0.12;
        box(0.6, h, 0.5, k % 2 === 0 ? actionMat : textMat, 14.4, 0.7 + level * 1.05, z - 1.1 + k * 0.72);
      }
    }
  }

  // Rapor panosu: arka duvarda yedi saatlik çubuk
  box(7.2, 3.1, 0.16, textMat, -4, 1.3, -7.95);
  const barHeights = [0.5, 0.9, 1.4, 1.1, 1.9, 2.3, 1.6];
  barHeights.forEach((h, i) => box(0.6, h, 0.1, i === 5 ? material((q) => q.warn, 0.4, 0.6) : actionMat, -6.4 + i * 0.8, 1.45, -7.82));

  paintables.forEach(({ mat, pick }) => {
    if (mat.emissive.getHex() !== 0) mat.emissive.copy(pick(p));
  });

  return {
    group,
    tables,
    paint: (q) => {
      paintables.forEach(({ mat, pick }) => {
        mat.color.copy(pick(q));
        if (mat.emissiveIntensity > 0 && mat.emissive.getHex() !== 0) mat.emissive.copy(pick(q));
      });
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}
