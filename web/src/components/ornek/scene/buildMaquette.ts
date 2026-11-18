// Restoran maketini kurar: salon, mutfak, kasa, depo, sokak ve bulut. Mimari maket dili seçildi;
// köpük levha duvarlar, ahşap masalar ve yalnızca durum taşıyan renkler. Böylece göz renge değil
// masanın durumuna gider. Geometri bir kez kurulur, tema yalnızca malzeme rengini değiştirir.
import * as THREE from 'three';
import type { ScenePalette } from './palette';

export type MaterialRole =
  | 'plate' | 'wall' | 'wood' | 'chair' | 'steel' | 'street' | 'ticket' | 'sync' | 'lamp' | 'cloud';

export interface TableHandle {
  cloth: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial>;
  hit: THREE.Mesh;
  top: THREE.Vector3;
}

export interface Maquette {
  root: THREE.Group;
  materials: Record<MaterialRole, THREE.MeshStandardMaterial>;
  tables: Map<string, TableHandle>;
  hitTargets: THREE.Object3D[];
  lamps: THREE.PointLight[];
  crates: THREE.Mesh[];
  crateMaterials: THREE.MeshStandardMaterial[];
  passPoint: THREE.Vector3;
  kasaPoint: THREE.Vector3;
  cloudPoint: THREE.Vector3;
  cloud: THREE.Group;
  courier: THREE.Group;
  route: THREE.CatmullRomCurve3;
  syncLine: THREE.Line<THREE.BufferGeometry, THREE.LineDashedMaterial>;
  kdsScreen: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  terminalScreen: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
}

const TABLE_SPOTS: ReadonlyArray<readonly [number, number]> = [
  [-3, 1.2], [0.6, 1.2], [4.2, 1.2],
  [-3, 4.8], [0.6, 4.8], [4.2, 4.8],
];

function makeMaterials(palette: ScenePalette): Record<MaterialRole, THREE.MeshStandardMaterial> {
  const matte = (color: string, roughness = 0.92) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });
  return {
    plate: matte(palette.plate),
    wall: matte(palette.wall),
    wood: matte(palette.wood, 0.75),
    chair: matte(palette.chair),
    steel: new THREE.MeshStandardMaterial({ color: palette.steel, roughness: 0.45, metalness: 0.35 }),
    street: matte(palette.street),
    ticket: matte(palette.ticket, 0.6),
    sync: new THREE.MeshStandardMaterial({ color: palette.sync, roughness: 0.4, emissive: palette.sync, emissiveIntensity: 0.35 }),
    lamp: new THREE.MeshStandardMaterial({ color: palette.lamp, emissive: palette.lamp, emissiveIntensity: 0.2 }),
    cloud: new THREE.MeshStandardMaterial({ color: palette.wall, roughness: 0.85, flatShading: true }),
  };
}

function box(w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// Duvar parçaları uç noktalarla tanımlanır; boşluk bırakılan yerler kapı ve servis penceresidir.
function wall(parent: THREE.Group, material: THREE.Material, x1: number, z1: number, x2: number, z2: number): void {
  const length = Math.hypot(x2 - x1, z2 - z1);
  const horizontal = Math.abs(z2 - z1) < 0.001;
  parent.add(box(horizontal ? length : 0.16, 1, horizontal ? 0.16 : length, material, (x1 + x2) / 2, 0.5, (z1 + z2) / 2));
}

function buildTable(parent: THREE.Group, materials: Record<MaterialRole, THREE.MeshStandardMaterial>, x: number, z: number, palette: ScenePalette): TableHandle {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.72, 10), materials.wood);
  leg.position.y = 0.36;
  leg.castShadow = true;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.08, 32), materials.wood);
  top.position.y = 0.76;
  top.castShadow = true;
  top.receiveShadow = true;
  const clothMaterial = new THREE.MeshStandardMaterial({ color: palette.clothEmpty, roughness: 0.95 });
  const cloth = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.02, 32), clothMaterial);
  cloth.position.y = 0.81;
  cloth.receiveShadow = true;
  group.add(leg, top, cloth);
  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const chair = new THREE.Group();
    chair.position.set(Math.cos(angle) * 1.15, 0, Math.sin(angle) * 1.15);
    chair.rotation.y = -angle - Math.PI / 2;
    chair.add(box(0.46, 0.08, 0.46, materials.chair, 0, 0.46, 0));
    chair.add(box(0.46, 0.5, 0.07, materials.chair, 0, 0.72, -0.2));
    chair.add(box(0.06, 0.44, 0.06, materials.chair, 0, 0.22, 0));
    group.add(chair);
  }
  // Tıklama alanı görünmez bir silindirdir; sandalyeler dahil masanın tamamı dokunulabilir olsun.
  const hit = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 1.4, 12), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = 0.7;
  group.add(hit);
  parent.add(group);
  return { cloth, hit, top: new THREE.Vector3(x, 0.84, z) };
}

function buildKitchen(root: THREE.Group, m: Record<MaterialRole, THREE.MeshStandardMaterial>): void {
  root.add(box(9.6, 0.02, 4.8, m.street, -1, 0.011, -5.5));
  root.add(box(7.4, 0.9, 0.9, m.steel, -1.4, 0.45, -7.3));
  root.add(box(0.9, 0.9, 2.6, m.steel, -5.2, 0.45, -5.6));
  for (let i = 0; i < 4; i += 1) root.add(box(0.7, 0.05, 0.55, m.chair, -3.8 + i * 1.1, 0.93, -7.3));
  root.add(box(2.4, 0.9, 1.1, m.wall, -0.9, 0.45, -5.2));
  // Servis penceresi: hazır tabak ve sipariş fişi burada buluşur.
  root.add(box(3, 0.1, 0.7, m.steel, 0, 1.0, -3));
}

function buildDepot(root: THREE.Group, m: Record<MaterialRole, THREE.MeshStandardMaterial>, palette: ScenePalette): {
  crates: THREE.Mesh[]; crateMaterials: THREE.MeshStandardMaterial[];
} {
  const crateMaterials = palette.crates.map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.85 }));
  root.add(box(0.5, 1.6, 4.2, m.wall, -11.55, 0.8, -5.6));
  const crates: THREE.Mesh[] = [];
  // En eski parti kapıya en yakın palettedir; FIFO düşümü önce onu boşaltır.
  const pallets = [-4.3, -5.6, -6.9];
  pallets.forEach((z, batch) => {
    root.add(box(1.9, 0.12, 1.1, m.wood, -9.2, 0.06, z));
    const layers: Array<readonly [number, number]> = [[-0.45, 1], [0.45, 1], [-0.45, 0], [0.45, 0]];
    layers.forEach(([dx, layer]) => {
      const crate = box(0.82, 0.62, 0.92, crateMaterials[batch], -9.2 + dx, 0.43 + layer * 0.64, z);
      crates.push(crate);
      root.add(crate);
    });
  });
  return { crates, crateMaterials };
}

function buildCourier(m: Record<MaterialRole, THREE.MeshStandardMaterial>): THREE.Group {
  const courier = new THREE.Group();
  courier.add(box(1.1, 0.22, 0.36, m.chair, 0, 0.42, 0));
  courier.add(box(0.5, 0.5, 0.5, m.sync, -0.35, 0.78, 0));
  courier.add(box(0.12, 0.6, 0.12, m.chair, 0.5, 0.7, 0));
  [-0.42, 0.45].forEach((x) => {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.07, 8, 18), m.steel);
    wheel.position.set(x, 0.24, 0);
    wheel.castShadow = true;
    courier.add(wheel);
  });
  return courier;
}

function buildCloud(m: Record<MaterialRole, THREE.MeshStandardMaterial>): THREE.Group {
  const cloud = new THREE.Group();
  const puffs: Array<readonly [number, number, number, number]> = [
    [0, 0, 0, 1.1], [1.1, -0.15, 0.2, 0.8], [-1.05, -0.2, 0.1, 0.75], [0.3, 0.35, -0.3, 0.8],
  ];
  puffs.forEach(([x, y, z, r]) => {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m.cloud);
    puff.scale.y = 0.62;
    puff.position.set(x, y, z);
    puff.castShadow = true;
    cloud.add(puff);
  });
  return cloud;
}

function screen(width: number, height: number): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> {
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ toneMapped: false }));
}

export function buildMaquette(palette: ScenePalette, withLamps: boolean): Maquette {
  const root = new THREE.Group();
  const m = makeMaterials(palette);

  const plate = box(24.4, 0.4, 16.4, m.plate, 0, -0.2, 0);
  root.add(plate);
  root.add(box(30, 0.3, 3.2, m.street, 0, -0.25, 10));
  root.add(box(30, 0.3, 3.4, m.plate, 0, -0.25, 13.3));

  wall(root, m.wall, -12.2, -8.2, 12.2, -8.2);
  wall(root, m.wall, -12.2, -8.2, -12.2, 8.2);
  wall(root, m.wall, 12.2, -8.2, 12.2, 8.2);
  wall(root, m.wall, -6, -3, -1.5, -3);
  wall(root, m.wall, 1.5, -3, 4, -3);
  wall(root, m.wall, -6, -8.2, -6, -3);
  wall(root, m.wall, -12.2, -3, -9.6, -3);
  wall(root, m.wall, -7.8, -3, -6, -3);
  wall(root, m.wall, 4, -8.2, 4, -3);
  wall(root, m.wall, -12.2, 8.2, -10.4, 8.2);
  wall(root, m.wall, -6.6, 8.2, -5, 8.2);

  buildKitchen(root, m);
  const { crates, crateMaterials } = buildDepot(root, m, palette);

  // Bar tezgâhı: arka sağ köşe, servis yolunu kapatmayacak şekilde duvara yaslı.
  root.add(box(6.6, 1, 0.8, m.wood, 8.1, 0.5, -6.6));
  for (let i = 0; i < 4; i += 1) root.add(box(0.36, 0.7, 0.36, m.chair, 6 + i * 1.4, 0.35, -5.6));

  const tables = new Map<string, TableHandle>();
  const hitTargets: THREE.Object3D[] = [];
  const lamps: THREE.PointLight[] = [];
  TABLE_SPOTS.forEach(([x, z], index) => {
    const handle = buildTable(root, m, x, z, palette);
    handle.hit.userData.tableId = `tbl_${index + 1}`;
    tables.set(`tbl_${index + 1}`, handle);
    hitTargets.push(handle.hit);
    // Maketin tavanı yok; lamba gövdesi havada asılı görünmesin diye yalnızca ışığı (koyu temada) eklenir.
    if (withLamps) {
      const light = new THREE.PointLight(palette.lamp, palette.lampIntensity, 4.2, 1.6);
      light.position.set(x, 2.4, z);
      lamps.push(light);
      root.add(light);
    }
  });

  // Kasa tezgâhı ve ekranı; senkron çizgisi buradan buluta çıkar.
  root.add(box(3.4, 1, 1.2, m.wood, 9.2, 0.5, 4.9));
  root.add(box(0.5, 0.12, 0.4, m.chair, 9, 1.06, 4.7));
  const terminalScreen = screen(1.5, 0.94);
  terminalScreen.position.set(9, 1.62, 4.75);
  // Önce yön, sonra eğim: ekran kasa önünde duran kişiye (ve kasa durağındaki kameraya) bakar.
  terminalScreen.rotation.order = 'YXZ';
  terminalScreen.rotation.set(-0.3, 0.6, 0);
  root.add(terminalScreen);
  root.add(box(0.08, 0.4, 0.08, m.chair, 9, 1.25, 4.6));

  const kdsScreen = screen(2.6, 1.3);
  kdsScreen.position.set(-0.9, 1.75, -6.7);
  root.add(kdsScreen);
  root.add(box(0.1, 1.1, 0.1, m.steel, -0.9, 0.55, -6.76));

  const courier = buildCourier(m);
  courier.position.set(-8.6, 0, 9.3);
  root.add(courier);
  const route = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-8.6, 0, 9.3), new THREE.Vector3(-3, 0, 10.4),
    new THREE.Vector3(4, 0, 9.6), new THREE.Vector3(10, 0, 10.4), new THREE.Vector3(13.4, 0, 11.3),
  ]);
  const routeTube = new THREE.Mesh(new THREE.TubeGeometry(route, 80, 0.05, 6, false), m.sync);
  routeTube.position.y = -0.06;
  root.add(routeTube);

  // Sokağın karşısı: teslimat adresinin olduğu yapı adası ve rotanın bittiği yerdeki işaret.
  const blocks: Array<readonly [number, number, number]> = [[-6, 1.1, 3.2], [-1.5, 0.7, 4], [3.6, 1.3, 3.4], [8.6, 0.9, 3.6], [13.4, 1.2, 3.2]];
  blocks.forEach(([x, h, w]) => root.add(box(w, h, 2, m.wall, x, h / 2 - 0.1, 13.4)));
  const pin = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.9, 16), m.sync);
  pin.rotation.x = Math.PI;
  pin.position.set(13.4, 1.9, 11.6);
  root.add(pin);
  const pinHead = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), m.sync);
  pinHead.position.set(13.4, 2.4, 11.6);
  root.add(pinHead);

  const cloud = buildCloud(m);
  const cloudPoint = new THREE.Vector3(3, 8.6, -1.5);
  cloud.position.copy(cloudPoint);
  root.add(cloud);

  const kasaPoint = new THREE.Vector3(10.6, 1.15, 5.1);
  const lineGeometry = new THREE.BufferGeometry().setFromPoints([kasaPoint, cloudPoint.clone().add(new THREE.Vector3(0.4, -0.6, 0.2))]);
  const syncLine = new THREE.Line(lineGeometry, new THREE.LineDashedMaterial({ color: palette.sync, dashSize: 0.3, gapSize: 0.2, transparent: true }));
  syncLine.computeLineDistances();
  root.add(syncLine);

  return {
    root, materials: m, tables, hitTargets, lamps, crates, crateMaterials,
    passPoint: new THREE.Vector3(0, 1.08, -3), kasaPoint, cloudPoint, cloud, courier, route,
    syncLine, kdsScreen, terminalScreen,
  };
}

export function applyPalette(maquette: Maquette, palette: ScenePalette): void {
  const m = maquette.materials;
  m.plate.color.set(palette.plate);
  m.wall.color.set(palette.wall);
  m.wood.color.set(palette.wood);
  m.chair.color.set(palette.chair);
  m.steel.color.set(palette.steel);
  m.street.color.set(palette.street);
  m.ticket.color.set(palette.ticket);
  m.sync.color.set(palette.sync);
  m.sync.emissive.set(palette.sync);
  m.lamp.color.set(palette.lamp);
  m.lamp.emissive.set(palette.lamp);
  m.lamp.emissiveIntensity = palette.lampIntensity > 0 ? 1.6 : 0.15;
  m.cloud.color.set(palette.wall);
  maquette.syncLine.material.color.set(palette.sync);
  maquette.crateMaterials.forEach((material, index) => material.color.set(palette.crates[index]));
  maquette.lamps.forEach((lamp) => {
    lamp.color.set(palette.lamp);
    lamp.intensity = palette.lampIntensity;
  });
}
