import * as THREE from 'three';
import gsap from 'gsap';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { BrainRegion, MeningeMode, MotionMode, ScanAxis } from '../types';
import { brainRegions } from '../data/regions';

type RegionCallback = (region: BrainRegion) => void;

type TrackedMaterial = (THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial) & {
  userData: {
    baseColor?: THREE.Color;
    baseEmissive?: THREE.Color;
    [key: string]: unknown;
  };
};

export class BrainExperience {
  public readonly scene = new THREE.Scene();
  public readonly camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  public readonly storyRoot = new THREE.Group();

  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;
  private visualRoot = new THREE.Group();
  private overlayRoot = new THREE.Group();
  private modelRoot: THREE.Group | null = null;
  private modelMeshes: THREE.Mesh[] = [];
  private resolvedRegionPositions = new Map<string, THREE.Vector3>();
  private proceduralRoot = new THREE.Group();
  private hotspotRoot = new THREE.Group();
  private meningeRoot = new THREE.Group();
  private scanRoot = new THREE.Group();
  private inflammationPoints: THREE.Points;
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private materials: TrackedMaterial[] = [];
  private hotspotMeshes: THREE.Mesh[] = [];
  private activeRegionId: string | null = null;
  private onRegionSelected: RegionCallback | null = null;
  private exploring = false;
  private motionMode: MotionMode = 'full';
  private inflammation = 0;
  private targetInflammation = 0;
  private scanAxis: ScanAxis = 'axial';
  private frame = 0;
  private lastTime = performance.now();
  private pointerDown = new THREE.Vector2();
  private disposed = false;
  private baseStoryRotation = new THREE.Euler(0.03, -0.12, 0);

  constructor(private canvas: HTMLCanvasElement, private rootElement: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.localClippingEnabled = true;

    this.camera.position.set(0, 0.05, 6.2);
    this.scene.add(this.storyRoot);
    this.storyRoot.add(this.visualRoot, this.overlayRoot);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enabled = false;
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.enablePan = false;
    this.controls.minDistance = 3.4;
    this.controls.maxDistance = 8.4;
    this.controls.maxPolarAngle = Math.PI * 0.82;
    this.controls.minPolarAngle = Math.PI * 0.18;

    this.setupLights();
    this.createProceduralBrain();
    this.inflammationPoints = this.createInflammationParticles();
    this.overlayRoot.add(this.inflammationPoints);
    this.createMeninges();
    this.createHotspots();
    this.createScanner();
    this.bindPointerEvents();
    this.resize();
    window.addEventListener('resize', this.resize);
    this.animate();
  }

  async loadOptionalModel(
    onProgress?: (progress: { loaded: number; total: number; ratio: number }) => void
  ): Promise<'sketchfab' | 'external' | 'procedural'> {
    const loader = new GLTFLoader();
    const base = import.meta.env.BASE_URL || './';
    const candidates: Array<{ url: string; mode: 'sketchfab' | 'external' }> = [
      { url: `${base}models/human-brain-web.glb`, mode: 'sketchfab' },
      { url: `${base}models/brain.glb`, mode: 'external' }
    ];

    for (const candidate of candidates) {
      try {
        const gltf = await loader.loadAsync(candidate.url, event => {
          const total = event.total || 0;
          const ratio = total > 0 ? THREE.MathUtils.clamp(event.loaded / total, 0, 1) : 0;
          onProgress?.({ loaded: event.loaded, total, ratio });
        });
        const model = gltf.scene;
        this.prepareExternalModel(model);
        this.proceduralRoot.visible = false;
        this.modelRoot = model;
        this.visualRoot.add(model);
        model.updateMatrixWorld(true);
        this.createModelMeningeShell(model);
        this.snapHotspotsToModel();
        onProgress?.({ loaded: 1, total: 1, ratio: 1 });
        return candidate.mode;
      } catch (error) {
        console.warn(`Não foi possível carregar ${candidate.url}.`, error);
      }
    }

    console.info('Modelo 3D externo não encontrado; usando cérebro procedural.');
    onProgress?.({ loaded: 1, total: 1, ratio: 1 });
    return 'procedural';
  }

  setRegionCallback(callback: RegionCallback): void {
    this.onRegionSelected = callback;
  }

  setMotionMode(mode: MotionMode): void {
    this.motionMode = mode;
    if (mode === 'reduced') {
      this.controls.enableDamping = false;
    } else {
      this.controls.enableDamping = true;
    }
  }

  setExplore(enabled: boolean): void {
    this.exploring = enabled;
    this.controls.enabled = enabled && this.motionMode === 'full';
    this.hotspotRoot.visible = enabled;
    this.rootElement.classList.toggle('interactive', enabled);
    this.canvas.setAttribute('aria-hidden', enabled ? 'false' : 'true');
    this.canvas.style.cursor = enabled ? 'grab' : 'default';
    if (!enabled) this.activeRegionId = null;
  }

  resetView(animated = false): void {
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.controls.target);
    gsap.killTweensOf(this.storyRoot.position);
    gsap.killTweensOf(this.storyRoot.scale);
    gsap.killTweensOf(this.storyRoot.rotation);

    if (animated && this.motionMode === 'full') {
      gsap.to(this.camera.position, {
        x: 0,
        y: 0.05,
        z: 6.2,
        duration: 0.62,
        ease: 'power2.out'
      });
      gsap.to(this.controls.target, {
        x: 0,
        y: 0,
        z: 0,
        duration: 0.62,
        ease: 'power2.out',
        onUpdate: () => this.controls.update()
      });
      gsap.to(this.storyRoot.position, {
        x: 0,
        y: 0,
        z: 0,
        duration: 0.62,
        ease: 'power2.out'
      });
      gsap.to(this.storyRoot.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.62,
        ease: 'power2.out'
      });
      gsap.to(this.storyRoot.rotation, {
        x: this.baseStoryRotation.x,
        y: this.baseStoryRotation.y,
        z: this.baseStoryRotation.z,
        duration: 0.62,
        ease: 'power2.out'
      });
      return;
    }

    this.camera.position.set(0, 0.05, 6.2);
    this.controls.target.set(0, 0, 0);
    this.storyRoot.position.set(0, 0, 0);
    this.storyRoot.scale.setScalar(1);
    this.storyRoot.rotation.copy(this.baseStoryRotation);
    this.controls.update();
  }

  resetInteractionCamera(animated = true, z = 6.1): void {
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.controls.target);

    if (animated && this.motionMode === 'full') {
      gsap.to(this.camera.position, {
        x: 0,
        y: 0.05,
        z,
        duration: 0.52,
        ease: 'power2.out'
      });
      gsap.to(this.controls.target, {
        x: 0,
        y: 0,
        z: 0,
        duration: 0.52,
        ease: 'power2.out',
        onUpdate: () => this.controls.update()
      });
    } else {
      this.camera.position.set(0, 0.05, z);
      this.controls.target.set(0, 0, 0);
      this.controls.update();
    }
  }

  selectRegion(id: string, animateCamera = true): void {
    const region = brainRegions.find(item => item.id === id);
    if (!region) return;
    this.activeRegionId = id;
    this.hotspotMeshes.forEach(mesh => {
      const material = mesh.material as THREE.MeshBasicMaterial;
      const active = mesh.userData.regionId === id;
      material.opacity = active ? 1 : 0.36;
      mesh.scale.setScalar(active ? 1.45 : 1);
    });
    if (animateCamera && this.motionMode === 'full') {
      const [x, y, z] = region.cameraPosition;
      const resolvedPosition = (this.resolvedRegionPositions.get(region.id)
        ?? new THREE.Vector3(...region.position)).clone().multiplyScalar(0.45);

      gsap.killTweensOf(this.camera.position);
      gsap.killTweensOf(this.controls.target);
      gsap.to(this.camera.position, {
        x, y, z,
        duration: 0.9,
        ease: 'power2.out'
      });
      gsap.to(this.controls.target, {
        x: resolvedPosition.x,
        y: resolvedPosition.y,
        z: resolvedPosition.z,
        duration: 0.9,
        ease: 'power2.out',
        onUpdate: () => this.controls.update()
      });
    }
    this.onRegionSelected?.(region);
  }

  setInflammation(value: number): void {
    this.targetInflammation = THREE.MathUtils.clamp(value, 0, 1);
  }

  setMeningeMode(mode: MeningeMode): void {
    this.meningeRoot.visible = mode !== 'brain';
    const meningeOpacity = mode === 'meninges' ? 0.24 : mode === 'both' ? 0.18 : 0;
    this.meningeRoot.traverse(object => {
      if (object instanceof THREE.Mesh && object.material instanceof THREE.MeshStandardMaterial) {
        object.material.opacity = meningeOpacity;
        object.material.emissiveIntensity = mode === 'meninges' ? 0.6 : 0.25;
      }
    });
    this.setInflammation(mode === 'brain' ? 0.62 : mode === 'both' ? 0.46 : 0.08);
  }

  setScanVisible(visible: boolean): void {
    this.scanRoot.visible = visible;
  }

  setScanAxis(axis: ScanAxis): void {
    this.scanAxis = axis;
    const plane = this.scanRoot.getObjectByName('scan-plane');
    if (!plane) return;
    plane.rotation.set(0, 0, 0);
    if (axis === 'axial') plane.rotation.x = Math.PI / 2;
    if (axis === 'coronal') plane.rotation.y = 0;
    if (axis === 'sagittal') plane.rotation.y = Math.PI / 2;
  }

  setScanProgress(progress: number): void {
    const p = THREE.MathUtils.clamp(progress, 0, 1);
    const plane = this.scanRoot.getObjectByName('scan-plane');
    if (!plane) return;
    const v = THREE.MathUtils.lerp(-1.8, 1.8, p);
    if (this.scanAxis === 'axial') plane.position.y = v;
    if (this.scanAxis === 'coronal') plane.position.z = v;
    if (this.scanAxis === 'sagittal') plane.position.x = v;
  }

  setOpacity(value: number): void {
    this.visualRoot.traverse(object => {
      if (object instanceof THREE.Mesh && object.material instanceof THREE.MeshStandardMaterial) {
        object.material.transparent = value < 1 || object.material.transparent;
        if (!object.userData.isMeninge) object.material.opacity = Math.min(object.material.opacity || 1, value);
      }
    });
  }

  private setupLights(): void {
    const ambient = new THREE.HemisphereLight(0x90c7ff, 0x1c0e14, 1.35);
    const key = new THREE.DirectionalLight(0xb7dcff, 4.1);
    key.position.set(-3.8, 3.2, 5.8);
    const rim = new THREE.PointLight(0x70ddec, 32, 13, 2);
    rim.position.set(3.7, 1.3, -2.2);
    const warm = new THREE.PointLight(0xff675b, 0, 9, 2);
    warm.name = 'warm-light';
    warm.position.set(-2.6, -1.0, 2.7);
    this.scene.add(ambient, key, rim, warm);
  }

  private createProceduralBrain(): void {
    const left = this.createFoldedLobe(0x90c9ee, -0.46);
    const right = this.createFoldedLobe(0x83bfe8, 0.46);
    left.rotation.y = 0.08;
    right.rotation.y = -0.08;
    this.proceduralRoot.add(left, right);

    const cerebellumMaterial = this.makeBrainMaterial(0x7caed0, 0.12);
    const cerebellumA = new THREE.Mesh(this.createFoldedGeometry(0.68, 44, 30, 0.038), cerebellumMaterial);
    const cerebellumB = new THREE.Mesh(this.createFoldedGeometry(0.68, 44, 30, 0.038), cerebellumMaterial.clone() as TrackedMaterial);
    this.trackMaterial(cerebellumB.material as TrackedMaterial);
    cerebellumA.scale.set(1.0, 0.68, 0.78);
    cerebellumB.scale.set(1.0, 0.68, 0.78);
    cerebellumA.position.set(-0.43, -1.0, -0.48);
    cerebellumB.position.set(0.43, -1.0, -0.48);
    cerebellumA.rotation.x = -0.2;
    cerebellumB.rotation.x = -0.2;
    this.proceduralRoot.add(cerebellumA, cerebellumB);

    const stemMaterial = this.makeBrainMaterial(0x729db8, 0.08);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.15, 28, 6), stemMaterial);
    stem.position.set(0.08, -1.43, -0.06);
    stem.rotation.z = -0.08;
    this.proceduralRoot.add(stem);

    this.proceduralRoot.scale.set(1.22, 1.06, 1.08);
    this.visualRoot.add(this.proceduralRoot);
  }

  private createFoldedLobe(color: number, offsetX: number): THREE.Mesh {
    const geometry = this.createFoldedGeometry(1.42, 72, 52, 0.052);
    const material = this.makeBrainMaterial(color, 0.18);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.set(0.72, 1, 0.82);
    mesh.position.x = offsetX;
    return mesh;
  }

  private createFoldedGeometry(radius: number, widthSegments: number, heightSegments: number, amount: number): THREE.BufferGeometry {
    const geometry = new THREE.SphereGeometry(radius, widthSegments, heightSegments);
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const vector = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      vector.fromBufferAttribute(pos, i);
      const n = vector.clone().normalize();
      const ridge =
        Math.sin((n.x * 1.7 + n.y * 0.8) * 16.0) * 0.45 +
        Math.sin((n.z * 1.3 - n.y * 0.9) * 20.0) * 0.32 +
        Math.sin((n.x + n.z) * 25.0) * 0.23;
      vector.addScaledVector(n, ridge * amount);
      pos.setXYZ(i, vector.x, vector.y, vector.z);
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
    return geometry;
  }

  private makeBrainMaterial(color: number, emissiveIntensity: number): TrackedMaterial {
    const material = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.64,
      metalness: 0.02,
      clearcoat: 0.16,
      clearcoatRoughness: 0.74,
      emissive: new THREE.Color(color).multiplyScalar(0.11),
      emissiveIntensity,
      transparent: true,
      opacity: 1
    }) as TrackedMaterial;
    this.trackMaterial(material);
    return material;
  }

  private trackMaterial(material: TrackedMaterial): void {
    material.userData.baseColor = material.color.clone();
    material.userData.baseEmissive = material.emissive.clone();
    this.materials.push(material);
  }

  private prepareExternalModel(model: THREE.Group): void {
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDimension = Math.max(size.x, size.y, size.z) || 1;
    const scale = 3.1 / maxDimension;

    // Centraliza corretamente depois da escala. O GLB original usa unidades
    // próprias do asset e não está centrado no (0,0,0).
    model.scale.setScalar(scale);
    model.position.copy(center).multiplyScalar(-scale);
    model.rotation.set(0, 0, 0);

    this.modelMeshes = [];
    model.traverse(object => {
      if (!(object instanceof THREE.Mesh)) return;
      this.modelMeshes.push(object);

      const sourceMaterial = Array.isArray(object.material) ? object.material[0] : object.material;
      const source = sourceMaterial instanceof THREE.MeshStandardMaterial ? sourceMaterial : null;

      const material = new THREE.MeshStandardMaterial({
        color: source?.color?.clone() ?? new THREE.Color(0xffffff),
        map: source?.map ?? null,
        normalMap: source?.normalMap ?? null,
        normalScale: source?.normalScale?.clone() ?? new THREE.Vector2(1, 1),
        roughness: source?.roughness ?? 0.58,
        metalness: source?.metalness ?? 0,
        emissive: 0x000000,
        emissiveIntensity: 0.02,
        transparent: true,
        opacity: 1,
        side: THREE.DoubleSide
      }) as TrackedMaterial;

      material.map && (material.map.colorSpace = THREE.SRGBColorSpace);
      this.trackMaterial(material);
      object.material = material;
      object.castShadow = false;
      object.receiveShadow = false;
    });

    model.updateMatrixWorld(true);
  }

  private createModelMeningeShell(model: THREE.Group): void {
    // Substitui a casca procedural por uma cópia transparente da geometria real.
    this.meningeRoot.clear();

    const shellMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x75e8f1,
      emissive: 0x1a6470,
      emissiveIntensity: 0.3,
      transparent: true,
      opacity: 0.18,
      roughness: 0.2,
      metalness: 0,
      transmission: 0.08,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    const shell = model.clone(true);
    shell.traverse(object => {
      if (!(object instanceof THREE.Mesh)) return;
      object.material = shellMaterial.clone();
      object.userData.isMeninge = true;
    });
    shell.scale.multiplyScalar(1.035);
    shell.position.multiplyScalar(1.035);
    shell.visible = true;
    this.meningeRoot.add(shell);
    this.meningeRoot.visible = false;
  }

  private snapHotspotsToModel(): void {
    if (!this.modelMeshes.length) return;
    this.modelRoot?.updateMatrixWorld(true);

    brainRegions.forEach(region => {
      const hotspot = this.hotspotMeshes.find(mesh => mesh.userData.regionId === region.id);
      if (!hotspot) return;

      const direction = new THREE.Vector3(...region.position).normalize();
      const originLocal = direction.clone().multiplyScalar(4.6);
      const targetLocal = new THREE.Vector3(0, 0, 0);
      this.visualRoot.updateMatrixWorld(true);
      const originWorld = this.visualRoot.localToWorld(originLocal);
      const targetWorld = this.visualRoot.localToWorld(targetLocal);
      this.raycaster.set(originWorld, targetWorld.sub(originWorld).normalize());
      const intersections = this.raycaster.intersectObjects(this.modelMeshes, true);
      const hit = intersections[0];

      if (hit) {
        // O hotspot vive no mesmo sistema de coordenadas visual do modelo.
        const localPoint = this.visualRoot.worldToLocal(hit.point.clone());
        hotspot.position.copy(localPoint).multiplyScalar(1.018);
        this.resolvedRegionPositions.set(region.id, hotspot.position.clone());
      } else {
        this.resolvedRegionPositions.set(region.id, new THREE.Vector3(...region.position));
      }
    });
  }

  private createInflammationParticles(): THREE.Points {
    const count = 750;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const radius = THREE.MathUtils.lerp(0.45, 2.1, Math.pow(Math.random(), 0.65));
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius * 0.95;
      positions[i * 3 + 1] = Math.cos(phi) * radius * 0.85;
      positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius * 0.78;
      sizes[i] = Math.random();
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    const material = new THREE.PointsMaterial({
      color: 0xff6b5e,
      size: 0.025,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const points = new THREE.Points(geometry, material);
    points.renderOrder = 5;
    return points;
  }

  private createMeninges(): void {
    const shellGeometry = this.createFoldedGeometry(1.66, 54, 38, 0.016);
    const material = new THREE.MeshPhysicalMaterial({
      color: 0x71e6ef,
      emissive: 0x1a6470,
      emissiveIntensity: 0.3,
      transparent: true,
      opacity: 0.18,
      roughness: 0.22,
      metalness: 0,
      transmission: 0.1,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const shellA = new THREE.Mesh(shellGeometry, material);
    shellA.scale.set(1.15, 1.06, 0.91);
    shellA.userData.isMeninge = true;
    const shellB = shellA.clone();
    shellB.scale.multiplyScalar(1.045);
    shellB.material = material.clone();
    shellB.userData.isMeninge = true;
    this.meningeRoot.add(shellA, shellB);
    this.meningeRoot.visible = false;
    this.visualRoot.add(this.meningeRoot);
  }

  private createHotspots(): void {
    const geometry = new THREE.SphereGeometry(0.065, 20, 14);
    brainRegions.forEach(region => {
      const material = new THREE.MeshBasicMaterial({ color: 0xaee0ff, transparent: true, opacity: 0.75, depthTest: false });
      const hotspot = new THREE.Mesh(geometry, material);
      hotspot.position.set(...region.position);
      hotspot.userData.regionId = region.id;
      hotspot.renderOrder = 20;
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.105, 0.12, 30),
        new THREE.MeshBasicMaterial({ color: 0x70d9ff, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthTest: false })
      );
      halo.lookAt(this.camera.position);
      hotspot.add(halo);
      this.hotspotMeshes.push(hotspot);
      this.hotspotRoot.add(hotspot);
    });
    this.hotspotRoot.visible = false;
    this.visualRoot.add(this.hotspotRoot);
  }

  private createScanner(): void {
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.5, 4.5),
      new THREE.MeshBasicMaterial({
        color: 0x88d8ff,
        transparent: true,
        opacity: 0.1,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    plane.name = 'scan-plane';
    const line = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(4.5, 4.5)),
      new THREE.LineBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.45 })
    );
    plane.add(line);
    this.scanRoot.add(plane);
    this.scanRoot.visible = false;
    this.visualRoot.add(this.scanRoot);
    this.setScanAxis('axial');
  }

  private bindPointerEvents(): void {
    this.canvas.addEventListener('pointerdown', event => {
      this.pointerDown.set(event.clientX, event.clientY);
      if (this.exploring) this.canvas.style.cursor = 'grabbing';
    });
    this.canvas.addEventListener('pointerup', event => {
      if (this.exploring) this.canvas.style.cursor = 'grab';
      const distance = this.pointerDown.distanceTo(new THREE.Vector2(event.clientX, event.clientY));
      if (!this.exploring || distance > 9) return;
      this.raycastRegion(event.clientX, event.clientY);
    });
  }

  private raycastRegion(clientX: number, clientY: number): void {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const intersections = this.raycaster.intersectObjects(this.hotspotMeshes, false);
    const first = intersections[0]?.object;
    const id = first?.userData.regionId as string | undefined;
    if (id) this.selectRegion(id, true);
  }

  private resize = (): void => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera.aspect = width / Math.max(height, 1);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, width < 720 ? 1.35 : 1.8));
  };

  private updateInflammation(delta: number): void {
    const speed = this.motionMode === 'reduced' ? 1 : Math.min(1, delta * 4.6);
    this.inflammation = THREE.MathUtils.lerp(this.inflammation, this.targetInflammation, speed);
    const warmColor = new THREE.Color(0xff6a57);
    const warmEmissive = new THREE.Color(0x8f211d);
    this.materials.forEach(material => {
      const baseColor = material.userData.baseColor ?? new THREE.Color(0x8bbdde);
      const baseEmissive = material.userData.baseEmissive ?? new THREE.Color(0x0a1c2b);
      material.color.copy(baseColor).lerp(warmColor, this.inflammation * 0.72);
      material.emissive.copy(baseEmissive).lerp(warmEmissive, this.inflammation * 0.8);
      material.emissiveIntensity = 0.1 + this.inflammation * 0.62;
    });
    const pointsMaterial = this.inflammationPoints.material as THREE.PointsMaterial;
    pointsMaterial.opacity = this.inflammation * 0.82;
    pointsMaterial.size = 0.018 + this.inflammation * 0.028;
    const warmLight = this.scene.getObjectByName('warm-light') as THREE.PointLight | undefined;
    if (warmLight) warmLight.intensity = this.inflammation * 42;
  }

  private animate = (): void => {
    if (this.disposed) return;
    const now = performance.now();
    const delta = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.frame += delta;
    this.updateInflammation(delta);

    if (!this.exploring && this.motionMode === 'full') {
      this.visualRoot.rotation.y = Math.sin(this.frame * 0.22) * 0.035;
      this.visualRoot.position.y = Math.sin(this.frame * 0.38) * 0.025;
    } else {
      this.visualRoot.rotation.y *= 0.94;
      this.visualRoot.position.y *= 0.94;
    }

    if (this.inflammationPoints.visible) {
      this.inflammationPoints.rotation.y += delta * (0.025 + this.inflammation * 0.18);
      this.inflammationPoints.rotation.x = Math.sin(this.frame * 0.18) * 0.08;
    }

    this.hotspotMeshes.forEach((hotspot, index) => {
      const scalePulse = 1 + Math.sin(this.frame * 2.2 + index) * 0.06;
      if (hotspot.userData.regionId !== this.activeRegionId) hotspot.scale.setScalar(scalePulse);
      hotspot.children.forEach(child => child.lookAt(this.camera.position));
    });

    if (this.scanRoot.visible) {
      const plane = this.scanRoot.getObjectByName('scan-plane') as THREE.Mesh | undefined;
      if (plane?.material instanceof THREE.MeshBasicMaterial) {
        plane.material.opacity = 0.07 + (Math.sin(this.frame * 4) + 1) * 0.025;
      }
    }

    if (this.controls.enabled) this.controls.update();
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.animate);
  };

  dispose(): void {
    this.disposed = true;
    window.removeEventListener('resize', this.resize);
    this.controls.dispose();
    this.renderer.dispose();
  }
}
