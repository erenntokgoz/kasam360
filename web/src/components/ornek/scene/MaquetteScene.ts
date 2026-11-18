// Maket sahnesinin denetçisi: çizim döngüsü, kamera durakları, masa tıklama ve durum animasyonları.
// React dışında tutulur; böylece her karede React yeniden çizim yapmaz, yalnızca durum değişince haber alır.
import * as THREE from 'three';
import type { FloorEvent, FloorSnapshot, FloorStore, TableState } from '@/lib/ornek/floorStore';
import { CAMERA_SHOTS, type StationId } from '@/lib/ornek/stations';
import { applyPalette, buildMaquette, type Maquette } from './buildMaquette';
import { PALETTES, readTheme, type ScenePalette } from './palette';
import { createSurface, drawKitchen, drawTerminal, type ScreenSurface } from './screens';

export interface SceneOptions {
  lowPower: boolean;
  reducedMotion: boolean;
  onFail: () => void;
}

interface Flight {
  mesh: THREE.Mesh;
  from: THREE.Vector3;
  to: THREE.Vector3;
  arc: number;
  elapsed: number;
  duration: number;
  done: () => void;
}

const UP = new THREE.Vector3(0, 1, 0);

export class MaquetteScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 220);
  private maquette: Maquette;
  private palette: ScenePalette;
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private kds: ScreenSurface | null;
  private terminal: ScreenSurface | null;
  private font: string;
  private station: StationId = 'hero';
  private camPosition = new THREE.Vector3();
  private camTarget = new THREE.Vector3();
  private desiredPosition = new THREE.Vector3();
  private desiredTarget = new THREE.Vector3();
  private pointer = new THREE.Vector2(0, 0);
  private raycaster = new THREE.Raycaster();
  private hoveredTable: string | null = null;
  private flights: Flight[] = [];
  private queueCubes: THREE.Mesh[] = [];
  private packetGeometry = new THREE.BoxGeometry(0.26, 0.26, 0.26);
  private ticketGeometry = new THREE.BoxGeometry(0.34, 0.03, 0.46);
  private clock = new THREE.Clock();
  private frame = 0;
  private rafId = 0;
  private visible = true;
  private dirty = true;
  private inset = { x: 0, y: 0 };
  private courierTime = 0;
  private perfSamples: number[] = [];
  private kdsTimer: number;
  private cleanups: Array<() => void> = [];

  constructor(private canvas: HTMLCanvasElement, private store: FloorStore, private options: SceneOptions) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !options.lowPower,
      powerPreference: options.lowPower ? 'low-power' : 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, options.lowPower ? 1 : 1.75));
    this.renderer.shadowMap.enabled = !options.lowPower;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.palette = PALETTES[readTheme()];
    this.scene.background = new THREE.Color(this.palette.background);
    this.maquette = buildMaquette(this.palette, !options.lowPower);
    this.maquette.materials.cloud.transparent = true;
    this.scene.add(this.maquette.root);

    this.hemi = new THREE.HemisphereLight(this.palette.hemiSky, this.palette.hemiGround, this.palette.hemiIntensity);
    this.sun = new THREE.DirectionalLight('#ffffff', this.palette.sunIntensity);
    this.sun.position.set(9, 20, 10);
    this.sun.castShadow = !options.lowPower;
    this.sun.shadow.mapSize.set(2048, 2048);
    const shadowCam = this.sun.shadow.camera;
    shadowCam.left = -17;
    shadowCam.right = 17;
    shadowCam.top = 14;
    shadowCam.bottom = -14;
    this.sun.shadow.bias = -0.0005;
    this.scene.add(this.hemi, this.sun);

    this.font = getComputedStyle(canvas).fontFamily || 'sans-serif';
    this.kds = createSurface(1024, 512);
    this.terminal = createSurface(640, 400);
    if (this.kds) this.maquette.kdsScreen.material.map = this.kds.texture;
    if (this.terminal) this.maquette.terminalScreen.material.map = this.terminal.texture;

    const shot = CAMERA_SHOTS.hero;
    this.camPosition.set(...shot.position);
    this.camTarget.set(...shot.target);
    this.applyShot(true);
    this.syncSnapshot(store.getSnapshot(), true);

    this.bindEvents();
    this.kdsTimer = window.setInterval(() => this.redrawScreens(), 30_000);
    this.resize();
    this.loop();
  }

  setStation(id: StationId): void {
    if (this.station === id) return;
    this.station = id;
    this.applyShot(this.options.reducedMotion);
  }

  // Metin paneli sahnenin bir kısmını kapattığında görüntünün merkezi açık kalan alana kaydırılır.
  setInset(x: number, y: number): void {
    this.inset = { x, y };
    this.resize();
  }

  dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.clearInterval(this.kdsTimer);
    this.cleanups.forEach((cleanup) => cleanup());
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const materials: THREE.Material[] = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
      }
    });
    this.kds?.texture.dispose();
    this.terminal?.texture.dispose();
    this.renderer.dispose();
  }

  private bindEvents(): void {
    const onResize = () => this.resize();
    const observer = new ResizeObserver(onResize);
    observer.observe(this.canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
    });
    visibility.observe(this.canvas);

    let downAt: { x: number; y: number } | null = null;
    const onMove = (event: PointerEvent) => {
      this.setPointer(event);
      this.updateHover();
    };
    const onDown = (event: PointerEvent) => {
      downAt = { x: event.clientX, y: event.clientY };
    };
    const onUp = (event: PointerEvent) => {
      if (!downAt || Math.hypot(event.clientX - downAt.x, event.clientY - downAt.y) > 8) return;
      this.setPointer(event);
      const tableId = this.pickTable();
      if (tableId) this.store.advanceTable(tableId);
    };
    this.canvas.addEventListener('pointermove', onMove);
    this.canvas.addEventListener('pointerdown', onDown);
    this.canvas.addEventListener('pointerup', onUp);

    const onLost = (event: Event) => {
      event.preventDefault();
      this.options.onFail();
    };
    this.canvas.addEventListener('webglcontextlost', onLost);

    const themeObserver = new MutationObserver(() => this.setTheme());
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const unsubscribe = this.store.subscribe(() => this.syncSnapshot(this.store.getSnapshot(), false));
    const offEvent = this.store.onEvent((event) => this.handleEvent(event));

    this.cleanups.push(
      () => observer.disconnect(),
      () => visibility.disconnect(),
      () => themeObserver.disconnect(),
      () => this.canvas.removeEventListener('pointermove', onMove),
      () => this.canvas.removeEventListener('pointerdown', onDown),
      () => this.canvas.removeEventListener('pointerup', onUp),
      () => this.canvas.removeEventListener('webglcontextlost', onLost),
      unsubscribe,
      offEvent,
    );
  }

  private setPointer(event: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    if (this.station === 'hero' && !this.options.reducedMotion) this.applyShot(false);
  }

  private pickTable(): string | null {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster.intersectObjects(this.maquette.hitTargets, false)[0];
    const id: unknown = hit?.object.userData.tableId;
    return typeof id === 'string' ? id : null;
  }

  private updateHover(): void {
    const id = this.pickTable();
    if (id === this.hoveredTable) return;
    this.hoveredTable = id;
    this.canvas.style.cursor = id ? 'pointer' : '';
    this.maquette.tables.forEach((handle, key) => {
      handle.cloth.material.emissive.set(key === id ? '#ffffff' : '#000000');
      handle.cloth.material.emissiveIntensity = key === id ? 0.12 : 0;
    });
    this.dirty = true;
  }

  private applyShot(instant: boolean): void {
    const shot = CAMERA_SHOTS[this.station];
    this.desiredTarget.set(...shot.target);
    this.desiredPosition.set(...shot.position);
    // Dar ekranda maket sığsın diye kamera bakış doğrultusunda geri çekilir.
    const aspect = this.camera.aspect || 1;
    if (aspect < 1.1) {
      const wide = this.station === 'hero' || this.station === 'bulut';
      const pull = wide ? (aspect < 0.6 ? 1.9 : 1.6) : 1.35;
      this.desiredPosition.sub(this.desiredTarget).multiplyScalar(pull).add(this.desiredTarget);
    }
    if (this.station === 'hero' && !this.options.reducedMotion) {
      this.desiredPosition.x += this.pointer.x * 1.2;
      this.desiredPosition.y += this.pointer.y * 0.8;
    }
    if (instant) {
      this.camPosition.copy(this.desiredPosition);
      this.camTarget.copy(this.desiredTarget);
    }
    this.dirty = true;
  }

  private resize(): void {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    if (width === 0 || height === 0) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.setViewOffset(width, height, -this.inset.x, this.inset.y, width, height);
    this.camera.updateProjectionMatrix();
    this.applyShot(false);
  }

  private setTheme(): void {
    this.palette = PALETTES[readTheme()];
    applyPalette(this.maquette, this.palette);
    (this.scene.background as THREE.Color).set(this.palette.background);
    this.hemi.color.set(this.palette.hemiSky);
    this.hemi.groundColor.set(this.palette.hemiGround);
    this.hemi.intensity = this.palette.hemiIntensity;
    this.sun.intensity = this.palette.sunIntensity;
    this.syncSnapshot(this.store.getSnapshot(), true);
  }

  private clothColor(state: TableState): string {
    if (state === 'open') return this.palette.clothOpen;
    if (state === 'bill') return this.palette.clothBill;
    return this.palette.clothEmpty;
  }

  private syncSnapshot(snapshot: FloorSnapshot, instant: boolean): void {
    snapshot.tables.forEach((table) => {
      const handle = this.maquette.tables.get(table.id);
      if (!handle) return;
      handle.cloth.userData.targetColor = new THREE.Color(this.clothColor(table.state));
      if (instant || this.options.reducedMotion) handle.cloth.material.color.copy(handle.cloth.userData.targetColor as THREE.Color);
    });
    this.maquette.crates.forEach((crate, index) => {
      crate.userData.targetScale = index < snapshot.stockUsed ? 0.001 : 1;
      if (instant || this.options.reducedMotion) crate.scale.setScalar(crate.userData.targetScale as number);
    });
    const online = snapshot.online;
    this.maquette.syncLine.visible = online;
    this.maquette.materials.cloud.opacity = online ? 1 : 0.4;
    this.redrawScreens();
  }

  private redrawScreens(): void {
    const snapshot = this.store.getSnapshot();
    if (this.kds) drawKitchen(this.kds, snapshot, this.palette, this.font, Date.now());
    if (this.terminal) drawTerminal(this.terminal, snapshot, this.palette, this.font);
    this.dirty = true;
  }

  private handleEvent(event: FloorEvent): void {
    const motion = !this.options.reducedMotion;
    if (event.type === 'order' && motion) {
      const handle = this.maquette.tables.get(event.tableId);
      if (!handle) return;
      const ticket = new THREE.Mesh(this.ticketGeometry, this.maquette.materials.ticket);
      ticket.castShadow = true;
      this.launch(ticket, handle.top.clone().add(new THREE.Vector3(0, 0.1, 0)), this.maquette.passPoint, 2.6, 1.1);
    } else if (event.type === 'queued') {
      // Kuyruk kasanın üstünde görünür bir yığın olur: internet yokken kaydın kaybolmadığını gösterir.
      const cube = new THREE.Mesh(this.packetGeometry, this.maquette.materials.sync);
      const index = this.queueCubes.length;
      cube.position.set(this.maquette.kasaPoint.x - 0.3 + (index % 3) * 0.3, this.maquette.kasaPoint.y + Math.floor(index / 3) * 0.3, this.maquette.kasaPoint.z - 0.2);
      cube.castShadow = true;
      this.queueCubes.push(cube);
      this.scene.add(cube);
    } else if (event.type === 'synced') {
      const queued = this.queueCubes.pop();
      if (!motion) {
        if (queued) this.disposeMesh(queued);
      } else {
        const packet = queued ?? new THREE.Mesh(this.packetGeometry, this.maquette.materials.sync);
        const from = queued ? queued.position.clone() : this.maquette.kasaPoint.clone();
        this.launch(packet, from, this.maquette.cloudPoint, 0.6, 1.3);
      }
    }
    this.dirty = true;
  }

  private launch(mesh: THREE.Mesh, from: THREE.Vector3, to: THREE.Vector3, arc: number, duration: number): void {
    mesh.position.copy(from);
    if (!mesh.parent) this.scene.add(mesh);
    this.flights.push({ mesh, from, to: to.clone(), arc, elapsed: 0, duration, done: () => this.disposeMesh(mesh) });
  }

  private disposeMesh(mesh: THREE.Mesh): void {
    this.scene.remove(mesh);
  }

  private step(dt: number, time: number): void {
    const motion = !this.options.reducedMotion;
    const ease = motion ? 1 - Math.exp(-dt * 2.4) : 1;
    this.camPosition.lerp(this.desiredPosition, ease);
    this.camTarget.lerp(this.desiredTarget, ease);
    this.camera.position.copy(this.camPosition);
    this.camera.lookAt(this.camTarget);

    const colorEase = motion ? 1 - Math.exp(-dt * 8) : 1;
    this.maquette.tables.forEach((handle) => {
      const target = handle.cloth.userData.targetColor;
      if (target instanceof THREE.Color) handle.cloth.material.color.lerp(target, colorEase);
    });
    this.maquette.crates.forEach((crate) => {
      const target = typeof crate.userData.targetScale === 'number' ? crate.userData.targetScale : 1;
      crate.scale.setScalar(THREE.MathUtils.lerp(crate.scale.x, target, colorEase));
    });

    this.flights = this.flights.filter((flight) => {
      flight.elapsed += dt;
      const t = Math.min(1, flight.elapsed / flight.duration);
      const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      flight.mesh.position.lerpVectors(flight.from, flight.to, eased);
      flight.mesh.position.addScaledVector(UP, Math.sin(Math.PI * eased) * flight.arc);
      flight.mesh.rotation.y = eased * Math.PI;
      if (t >= 1) flight.done();
      return t < 1;
    });

    if (motion) {
      // Kurye sokağın sonuna gider, kısa bir duraktan sonra kapıdan yeniden çıkar.
      this.courierTime = (this.courierTime + dt) % 11;
      const progress = Math.min(1, this.courierTime / 9);
      const route = this.maquette.route;
      this.maquette.courier.position.copy(route.getPointAt(progress));
      const tangent = route.getTangentAt(progress);
      this.maquette.courier.rotation.y = Math.atan2(-tangent.z, tangent.x);
      this.maquette.cloud.position.y = this.maquette.cloudPoint.y + Math.sin(time * 0.6) * 0.12;
    }
  }

  private watchPerformance(dt: number): void {
    if (this.perfSamples.length >= 90 || this.options.lowPower) return;
    this.perfSamples.push(dt);
    if (this.perfSamples.length < 90) return;
    const average = this.perfSamples.reduce((sum, value) => sum + value, 0) / this.perfSamples.length;
    // Kare süresi 28 ms'yi aşıyorsa gölge ve yüksek çözünürlük kapatılır; sayfa akıcı kalır.
    if (average > 0.028) {
      this.renderer.shadowMap.enabled = false;
      this.sun.castShadow = false;
      this.renderer.setPixelRatio(1);
      this.resize();
    }
  }

  private loop = (): void => {
    this.rafId = requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.1);
    if (!this.visible || document.hidden) return;
    this.frame += 1;
    if (this.options.lowPower && this.frame % 2 === 1) return;
    const step = this.options.lowPower ? dt * 2 : dt;
    this.step(step, this.clock.elapsedTime);
    const moving = !this.options.reducedMotion || this.flights.length > 0;
    if (!moving && !this.dirty) return;
    this.dirty = false;
    this.watchPerformance(dt);
    this.renderer.render(this.scene, this.camera);
  };
}
