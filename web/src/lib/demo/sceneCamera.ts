import * as THREE from 'three';

// Her bölüm aşamasının kamera konumu, bakış noktası ve yatay kaydırması.
// shift: görüntüyü yatayda kaydırır; kart solda ise sahne sağa taşınır ki kart sahneyi örtmesin.
export type CameraPhase = { pos: [number, number, number]; look: [number, number, number]; fov: number; shift: number };

export const PHASES: CameraPhase[] = [
  { pos: [-4, 17, 19], look: [2, 0, -1], fov: 34, shift: 0.2 }, // 0 hero: salon genel
  { pos: [-9, 9.5, 8.5], look: [-3, 0, 0.5], fov: 34, shift: 0.2 }, // 1 salon
  { pos: [7, 5.5, 0.5], look: [10.5, 1.2, -5], fov: 34, shift: -0.2 }, // 2 mutfak
  { pos: [4, 6, 12], look: [10.5, 1, 4.5], fov: 34, shift: 0.2 }, // 3 kasa
  { pos: [4, 5.5, 3.5], look: [13.2, 2, -0.5], fov: 34, shift: -0.2 }, // 4 stok rafı
  { pos: [-4, 5.5, 3], look: [-4, 3, -8], fov: 34, shift: 0.2 }, // 5 raporlar
  { pos: [2, 24, 21], look: [3, 0, -1], fov: 36, shift: 0 }, // 6 geniş
];

const tmpPos = new THREE.Vector3();
const tmpLook = new THREE.Vector3();

// Kamera hedef aşamaya sönümlenerek yaklaşır; azaltılmış harekette doğrudan atlar.
export class CameraRig {
  private pos = new THREE.Vector3(...PHASES[0].pos);
  private look = new THREE.Vector3(...PHASES[0].look);
  private fov = PHASES[0].fov;
  private shift = PHASES[0].shift;
  private target = 0;

  constructor(private camera: THREE.PerspectiveCamera) {}

  setPhase(index: number, instant: boolean): void {
    this.target = Math.max(0, Math.min(PHASES.length - 1, index));
    if (instant) this.step(1);
  }

  step(k: number): number {
    const p = PHASES[this.target];
    tmpPos.set(...p.pos);
    tmpLook.set(...p.look);
    this.pos.lerp(tmpPos, k);
    this.look.lerp(tmpLook, k);
    this.fov += (p.fov - this.fov) * k;
    this.shift += (p.shift - this.shift) * k;
    this.camera.position.copy(this.pos);
    this.camera.fov = this.fov;
    this.camera.lookAt(this.look);
    this.camera.updateProjectionMatrix();
    return this.shift;
  }
}

// Dar ekranda kaydırma uygulanmaz; sahne tam genişlikte kalır.
export function applyShift(camera: THREE.PerspectiveCamera, w: number, h: number, shift: number): void {
  const offset = w >= 860 ? -shift * w : 0;
  camera.setViewOffset(w, h, offset, 0, w, h);
}
