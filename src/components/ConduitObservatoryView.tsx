import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import type { ActiveTrioSlots, DailyScheduleTimes, WisdomDeck } from '../types/wisdom';
import { TWELVE_FRUITS } from '../data/twelveFruits';
import { FruitGlyph } from './FruitGlyph';

interface ConduitObservatoryViewProps {
  decks: WisdomDeck[];
  activeTrio: ActiveTrioSlots;
  scheduleTimes: DailyScheduleTimes;
  selectedFruitId: number;
  maturedFruits: Record<number, boolean>;
  onSelectFruit: (fruitId: number) => void;
  onToggleFruitMatured: (fruitId: number) => void;
  onSaveFruitToArchive: (fruitId: number) => void;
  onReadAloud: (text: string) => void;
  onOpenBanquetWeek: (week: 1 | 2 | 3 | 4) => void;
}

const _tempVec3 = new THREE.Vector3();
const _dummyObj = new THREE.Object3D();

export const ConduitObservatoryView: React.FC<ConduitObservatoryViewProps> = ({
  decks,
  activeTrio,
  scheduleTimes,
  selectedFruitId,
  maturedFruits,
  onSelectFruit,
  onToggleFruitMatured,
  onSaveFruitToArchive,
  onReadAloud,
  onOpenBanquetWeek,
}) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const [autoOrbit, setAutoOrbit] = useState(true);
  const [streamFlow, setStreamFlow] = useState(true);
  const [weekFilter, setWeekFilter] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [fallback2D, setFallback2D] = useState(false);

  const autoOrbitRef = useRef(autoOrbit);
  autoOrbitRef.current = autoOrbit;

  const streamFlowRef = useRef(streamFlow);
  streamFlowRef.current = streamFlow;

  const weekFilterRef = useRef(weekFilter);
  weekFilterRef.current = weekFilter;

  const selectedFruitIdRef = useRef(selectedFruitId);
  selectedFruitIdRef.current = selectedFruitId;

  const maturedFruitsRef = useRef(maturedFruits);
  maturedFruitsRef.current = maturedFruits;

  const onSelectFruitRef = useRef(onSelectFruit);
  onSelectFruitRef.current = onSelectFruit;

  const resetCameraRef = useRef<(() => void) | null>(null);
  const syncVisualsRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    syncVisualsRef.current?.();
  }, [selectedFruitId, maturedFruits, weekFilter]);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    // Detect software WebGL vs GPU or lack of WebGL
    let webglAvailable = false;
    let isSoftwareGl = true;
    try {
      const probeCanvas = document.createElement('canvas');
      const gl =
        probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (gl) {
        webglAvailable = true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
          gpu
        );
      }
    } catch {
      webglAvailable = false;
    }

    if (!webglAvailable) {
      setFallback2D(true);
      return;
    }

    const width = container.clientWidth || 780;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050914);
    scene.fog = new THREE.FogExp2(0x050914, 0.022);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 120);
    const targetSpherical = { theta: 0.45, phi: 1.24, radius: 17.5 };
    const currentSpherical = { theta: 0.45, phi: 1.24, radius: 17.5 };

    const updateCameraPosition = () => {
      const sinPhi = Math.sin(currentSpherical.phi);
      camera.position.set(
        currentSpherical.radius * sinPhi * Math.sin(currentSpherical.theta),
        currentSpherical.radius * Math.cos(currentSpherical.phi) + 0.5,
        currentSpherical.radius * sinPhi * Math.cos(currentSpherical.theta)
      );
      camera.lookAt(0, 0.4, 0);
    };
    updateCameraPosition();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // RoomEnvironment studio reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Warm/Cool Studio Rig
    const hemiLight = new THREE.HemisphereLight(0x9fb1cc, 0x0b1329, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfde68a, 2.2);
    keyLight.position.set(8, 14, 10);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const crownLight = new THREE.PointLight(0xf5c542, 3.0, 35);
    crownLight.position.set(0, 7.0, 0);
    scene.add(crownLight);

    const riverLight = new THREE.PointLight(0x38bdf8, 2.1, 28);
    riverLight.position.set(0, -3.2, 2.5);
    scene.add(riverLight);

    // Contact shadow grounding plane
    const groundGroup = new THREE.Group();
    const outerBasinGeo = new THREE.RingGeometry(1.1, 5.8, 64);
    const outerBasinMat = new THREE.MeshStandardMaterial({
      color: 0x0f1a36,
      roughness: 0.7,
      metalness: 0.25,
      side: THREE.DoubleSide,
    });
    const outerBasin = new THREE.Mesh(outerBasinGeo, outerBasinMat);
    outerBasin.rotation.x = -Math.PI / 2;
    outerBasin.position.y = -5.2;
    groundGroup.add(outerBasin);

    const innerPoolGeo = new THREE.CircleGeometry(1.1, 48);
    const innerPoolMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0c4a6e,
      emissiveIntensity: 0.7,
      roughness: 0.2,
      metalness: 0.6,
    });
    const innerPool = new THREE.Mesh(innerPoolGeo, innerPoolMat);
    innerPool.rotation.x = -Math.PI / 2;
    innerPool.position.y = -5.18;
    groundGroup.add(innerPool);
    scene.add(groundGroup);

    // Instanced Starfield Arch (>20 items -> InstancedMesh)
    const starCount = 180;
    const starGeo = new THREE.SphereGeometry(0.045, 8, 8);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    const starInstanced = new THREE.InstancedMesh(starGeo, starMat, starCount);
    for (let i = 0; i < starCount; i++) {
      const angle = (i / starCount - 0.5) * Math.PI * 1.85;
      const dist = 18 + (i % 11) * 1.9;
      const y = 3.5 + ((i * 7) % 15) - 4.5;
      _dummyObj.position.set(
        Math.cos(angle) * dist,
        y,
        Math.sin(angle) * dist - 4
      );
      const s = 0.7 + (i % 5) * 0.22;
      _dummyObj.scale.set(s, s, s);
      _dummyObj.updateMatrix();
      starInstanced.setMatrixAt(i, _dummyObj.matrix);
    }
    starInstanced.instanceMatrix.needsUpdate = true;
    starInstanced.computeBoundingSphere();
    scene.add(starInstanced);

    // Composite Tree of Life Structure (Multi-part THREE.Group)
    const treeGroup = new THREE.Group();

    // 1. Sovereign Headwater Crown (3-part composite at apex)
    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, 6.2, 0);
    const crownCoreGeo = new THREE.SphereGeometry(0.88, 28, 28);
    const crownCoreMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xf5c542,
      emissiveIntensity: 0.95,
      roughness: 0.15,
      metalness: 0.85,
    });
    crownGroup.add(new THREE.Mesh(crownCoreGeo, crownCoreMat));

    const haloOuterGeo = new THREE.TorusGeometry(1.52, 0.045, 16, 64);
    const haloOuterMat = new THREE.MeshStandardMaterial({
      color: 0xf5c542,
      roughness: 0.2,
      metalness: 0.9,
    });
    const haloOuterMesh = new THREE.Mesh(haloOuterGeo, haloOuterMat);
    haloOuterMesh.rotation.x = Math.PI / 2.2;
    crownGroup.add(haloOuterMesh);

    const haloInnerGeo = new THREE.TorusGeometry(1.18, 0.03, 12, 48);
    const haloInnerMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.3,
      metalness: 0.7,
    });
    const haloInnerMesh = new THREE.Mesh(haloInnerGeo, haloInnerMat);
    haloInnerMesh.rotation.y = Math.PI / 3;
    crownGroup.add(haloInnerMesh);
    treeGroup.add(crownGroup);

    // 2. Central Crystal River Conduit Trunk + Root Flutes
    const trunkGeo = new THREE.CylinderGeometry(0.2, 0.38, 11.4, 24);
    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0c4a6e,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      metalness: 0.4,
      transparent: true,
      opacity: 0.84,
    });
    const trunkMesh = new THREE.Mesh(trunkGeo, trunkMat);
    trunkMesh.position.set(0, 0.3, 0);
    treeGroup.add(trunkMesh);

    // 3. Four Weekly Canopy Tier Rings & Three Vertical Time-of-Day Conduit Rails
    const tierY: Record<number, number> = { 1: -3.2, 2: -1.0, 3: 1.2, 4: 3.4 };
    const slotAngles: Record<string, number> = {
      morning: 0,
      afternoon: (Math.PI * 2) / 3,
      evening: (Math.PI * 4) / 3,
    };
    const slotHex: Record<string, number> = {
      morning: 0xf5c542, // Insight Gold
      afternoon: 0x38bdf8, // Responsibility Cyan
      evening: 0x34d399, // Maturity Emerald
    };

    [1, 2, 3, 4].forEach((wk) => {
      const radius = 4.6 - (wk - 1) * 0.55;
      const ringGeo = new THREE.TorusGeometry(radius, 0.032, 12, 64);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0x263c6b,
        roughness: 0.45,
        metalness: 0.7,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = tierY[wk];
      treeGroup.add(ring);
    });

    (['morning', 'afternoon', 'evening'] as const).forEach((slot) => {
      const ang = slotAngles[slot];
      const pts: THREE.Vector3[] = [];
      [1, 2, 3, 4].forEach((wk) => {
        const r = 4.6 - (wk - 1) * 0.55;
        pts.push(
          new THREE.Vector3(Math.cos(ang) * r, tierY[wk], Math.sin(ang) * r)
        );
      });
      pts.push(new THREE.Vector3(0, 6.2, 0));
      const curve = new THREE.CatmullRomCurve3(pts);
      const railGeo = new THREE.TubeGeometry(curve, 36, 0.038, 8, false);
      const railMat = new THREE.MeshStandardMaterial({
        color: slotHex[slot],
        roughness: 0.3,
        metalness: 0.8,
        transparent: true,
        opacity: 0.55,
      });
      treeGroup.add(new THREE.Mesh(railGeo, railMat));
    });

    // 4. Twelve Composite Fruit Vessels (3-part group per fruit: Calyx Cap + Fruit Body + Stem Ring)
    const clickableFruitMeshes: THREE.Mesh[] = [];
    const fruitRecords: Array<{
      id: number;
      week: number;
      group: THREE.Group;
      bodyMat: THREE.MeshStandardMaterial;
    }> = [];

    const selectionHaloGeo = new THREE.TorusGeometry(0.74, 0.05, 16, 48);
    const selectionHaloMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const selectionHalo = new THREE.Mesh(selectionHaloGeo, selectionHaloMat);
    treeGroup.add(selectionHalo);

    TWELVE_FRUITS.forEach((fruit) => {
      const r = 4.6 - (fruit.week - 1) * 0.55;
      const ang = slotAngles[fruit.slot] + (fruit.week - 1) * 0.22;
      const x = Math.cos(ang) * r;
      const y = tierY[fruit.week];
      const z = Math.sin(ang) * r;

      // Branch tube from central river to fruit node
      const branchCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, y - 0.55, 0),
        new THREE.Vector3(x * 0.5, y - 0.15, z * 0.5),
        new THREE.Vector3(x, y, z),
      ]);
      const branchGeo = new THREE.TubeGeometry(branchCurve, 16, 0.045, 8, false);
      const branchMat = new THREE.MeshStandardMaterial({
        color: slotHex[fruit.slot],
        roughness: 0.4,
        metalness: 0.65,
      });
      treeGroup.add(new THREE.Mesh(branchGeo, branchMat));

      // Composite 3-part Fruit Group
      const fGroup = new THREE.Group();
      fGroup.position.set(x, y, z);

      const orbRadius = fruit.id === 12 ? 0.56 : 0.43;
      const bodyGeo = new THREE.SphereGeometry(orbRadius, 24, 24);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: fruit.id === 12 ? 0xffffff : slotHex[fruit.slot],
        emissive: fruit.id === 12 ? 0xf5c542 : slotHex[fruit.slot],
        emissiveIntensity: fruit.id === 12 ? 0.85 : 0.45,
        roughness: 0.22,
        metalness: 0.25,
      });
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
      bodyMesh.userData = { fruitId: fruit.id, week: fruit.week };
      bodyMesh.layers.enable(1);
      fGroup.add(bodyMesh);
      clickableFruitMeshes.push(bodyMesh);

      // Botanical Calyx Crown on top of fruit
      const calyxGeo = new THREE.ConeGeometry(orbRadius * 0.55, 0.24, 6);
      const calyxMat = new THREE.MeshStandardMaterial({
        color: 0xf5c542,
        roughness: 0.5,
        metalness: 0.8,
      });
      const calyxMesh = new THREE.Mesh(calyxGeo, calyxMat);
      calyxMesh.position.y = orbRadius + 0.06;
      fGroup.add(calyxMesh);

      // Equatorial Brass Ring Accent
      const eqRingGeo = new THREE.TorusGeometry(orbRadius * 1.06, 0.024, 10, 32);
      const eqRingMat = new THREE.MeshStandardMaterial({
        color: 0xfde68a,
        roughness: 0.25,
        metalness: 0.9,
      });
      const eqRingMesh = new THREE.Mesh(eqRingGeo, eqRingMat);
      eqRingMesh.rotation.x = Math.PI / 2;
      fGroup.add(eqRingMesh);

      treeGroup.add(fGroup);
      fruitRecords.push({
        id: fruit.id,
        week: fruit.week,
        group: fGroup,
        bodyMat,
      });
    });

    scene.add(treeGroup);

    // 5. Instanced Light-Water Drops Descending the Conduit (>20 repeated items -> InstancedMesh)
    const dropCount = 72;
    const dropGeo = new THREE.SphereGeometry(0.068, 10, 10);
    const dropMat = new THREE.MeshBasicMaterial({ color: 0xf5c542 });
    const dropInstanced = new THREE.InstancedMesh(dropGeo, dropMat, dropCount);
    dropInstanced.frustumCulled = false;

    const dropStates = Array.from({ length: dropCount }, (_, i) => ({
      x: ((i % 7) - 3) * 0.045,
      y: -5.1 + (i / dropCount) * 11.2,
      z: (((i * 3) % 7) - 3) * 0.045,
      speed: 1.4 + (i % 5) * 0.35,
    }));

    const updateDropInstances = (dt: number) => {
      for (let i = 0; i < dropCount; i++) {
        const st = dropStates[i];
        if (streamFlowRef.current) {
          st.y -= st.speed * dt;
          if (st.y < -5.1) st.y = 6.1;
        }
        _dummyObj.position.set(st.x, st.y, st.z);
        _dummyObj.scale.set(1, 1.35, 1);
        _dummyObj.updateMatrix();
        dropInstanced.setMatrixAt(i, _dummyObj.matrix);
      }
      dropInstanced.instanceMatrix.needsUpdate = true;
    };
    updateDropInstances(0);
    scene.add(dropInstanced);

    const syncFruitSelectionVisuals = () => {
      const selId = selectedFruitIdRef.current;
      const matMap = maturedFruitsRef.current;
      const wkFilter = weekFilterRef.current;

      fruitRecords.forEach((rec) => {
        const isSelected = rec.id === selId;
        const isMatured = Boolean(matMap[rec.id]);
        const wkMatches = wkFilter === 0 || wkFilter === rec.week;

        const targetScale = isSelected ? 1.28 : isMatured ? 1.14 : 1.0;
        rec.group.scale.set(targetScale, targetScale, targetScale);
        rec.bodyMat.emissiveIntensity = isSelected
          ? 1.1
          : isMatured
            ? 0.8
            : wkMatches
              ? 0.38
              : 0.12;
        rec.bodyMat.opacity = wkMatches ? 1.0 : 0.28;
        rec.bodyMat.transparent = !wkMatches;

        if (isSelected) {
          selectionHalo.position.copy(rec.group.position);
        }
      });
    };

    syncVisualsRef.current = syncFruitSelectionVisuals;
    resetCameraRef.current = () => {
      targetSpherical.theta = 0.45;
      targetSpherical.phi = 1.24;
      targetSpherical.radius = 17.5;
    };
    syncFruitSelectionVisuals();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer Interaction & Raycasting on Layer 1
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let dragDistance = 0;
    let prevX = 0;
    let prevY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDistance = 0;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      dragDistance += Math.abs(dx) + Math.abs(dy);
      prevX = e.clientX;
      prevY = e.clientY;
      targetSpherical.theta -= dx * 0.0075;
      targetSpherical.phi = THREE.MathUtils.clamp(
        targetSpherical.phi - dy * 0.0065,
        0.45,
        2.35
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (dragDistance < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(clickableFruitMeshes, false);
        if (hits.length > 0) {
          const hitId = Number(hits[0].object.userData.fruitId);
          if (hitId >= 1 && hitId <= 12) {
            onSelectFruitRef.current(hitId);
          }
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetSpherical.radius = THREE.MathUtils.clamp(
        targetSpherical.radius + e.deltaY * 0.01,
        9.5,
        25
      );
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    };

    const domElem = renderer.domElement;
    domElem.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domElem.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', onResize);

    // Paced render loop (software WebGL fenceSync guard + exponential damping)
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.1);

      if (autoOrbitRef.current && !isDragging) {
        targetSpherical.theta += dt * 0.18;
      }

      currentSpherical.theta = THREE.MathUtils.damp(
        currentSpherical.theta,
        targetSpherical.theta,
        7,
        dt
      );
      currentSpherical.phi = THREE.MathUtils.damp(
        currentSpherical.phi,
        targetSpherical.phi,
        7,
        dt
      );
      currentSpherical.radius = THREE.MathUtils.damp(
        currentSpherical.radius,
        targetSpherical.radius,
        7,
        dt
      );
      updateCameraPosition();

      haloOuterMesh.rotation.z += dt * 0.65;
      haloInnerMesh.rotation.x += dt * 0.45;
      selectionHalo.lookAt(_tempVec3.copy(camera.position));

      updateDropInstances(dt);

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      domElem.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domElem.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  const selectedFruit =
    TWELVE_FRUITS.find((f) => f.id === selectedFruitId) || TWELVE_FRUITS[0];
  const isMatured = Boolean(maturedFruits[selectedFruit.id]);
  const slotBookId = activeTrio[selectedFruit.slot];
  const slotBook = decks.find((d) => d.id === slotBookId) || decks[0];
  const slotTime = scheduleTimes[selectedFruit.slot];

  return (
    <div className="space-y-8">
      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#D6CEBE] dark:border-[#1E2E54]">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[#B45309] dark:text-[#38BDF8]">
            SOURCE → STREAM → FRUIT · 3D TREE OF LIFE CONDUIT
          </p>
          <h1 className="text-3xl font-serif font-semibold">
            Living Tree of Life Observatory
          </h1>
          <p className="text-sm text-[#57534E] dark:text-[#9FB1CC] max-w-2xl">
            Watch the Sovereign Headwater pour Light Water down the central river into 12 Harvest Fruits across 4 weekly canopy tiers. Click any fruit orb or number below to inspect the area of Insight, Responsibility, or Maturity you are cultivating.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenBanquetWeek(selectedFruit.week)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#B45309] text-white dark:bg-[#F5C542] dark:text-[#060B19] hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <span>Open Week {selectedFruit.week} in Banquet Table</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Observatory Grid: Unobstructed 3D Viewport + Selected Fruit Telemetry Below/Beside */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* 3D Viewport Stage with Collapsible Bottom Dock */}
        <div className="lg:col-span-8 flex flex-col bg-[#050914] border border-[#1E2E54] overflow-hidden">
          {/* Minimal Top Spec Bar */}
          <div className="px-4 py-2.5 bg-[#0B1329] border-b border-[#1E2E54] flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#9FB1CC]">
            <span>
              TREE OF LIFE · 4 WEEKLY CANOPY TIERS · DRAG TO ORBIT · CLICK ANY FRUIT
            </span>
            <span className="text-[#F5C542]">
              Active: Fruit {selectedFruit.id} ({selectedFruit.shortName})
            </span>
          </div>

          {/* Isolated Canvas Mount + Collapsible Bottom Dock */}
          <div className="relative flex-1 min-h-[460px] w-full bg-[#050914]">
            {!fallback2D ? (
              <div
                ref={canvasMountRef}
                className="w-full h-[480px] cursor-grab active:cursor-grabbing"
              />
            ) : (
              <div className="w-full h-[480px] flex flex-col items-center justify-center p-6 text-center text-[#E2E8F0] space-y-4">
                <p className="text-sm font-mono text-[#F5C542]">
                  SOVEREIGN HEADWATER (REV 22:1–2 · GEN 2:10)
                </p>
                <div className="grid grid-cols-3 gap-3 max-w-lg w-full">
                  {TWELVE_FRUITS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onSelectFruit(f.id)}
                      className={`p-2.5 text-xs border text-left transition-colors ${
                        f.id === selectedFruitId
                          ? 'bg-[#162447] border-[#F5C542] text-white'
                          : 'bg-[#0B1329] border-[#1E2E54] text-[#9FB1CC]'
                      }`}
                    >
                      <div className="font-mono text-[11px] text-[#F5C542]">
                        Wk {f.week} · #{f.id}
                      </div>
                      <div className="font-semibold truncate">{f.shortName}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Collapsible Bottom Control Dock (Zero Side-Panel Clutter, No Backdrop Blur over WebGL) */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[94%] max-w-[720px] pointer-events-auto">
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setHudCollapsed((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-mono bg-[#0B1329] text-[#E2E8F0] border border-b-0 border-[#3B5284] whitespace-nowrap"
                >
                  {hudCollapsed ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Show Observatory Controls</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Hide Controls</span>
                    </>
                  )}
                </button>
              </div>

              {!hudCollapsed && (
                <div className="bg-[#0B1329] border border-[#3B5284] p-3 space-y-2.5 text-xs text-[#E2E8F0]">
                  {/* Row 1: Camera & Tier Filters */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {([0, 1, 2, 3, 4] as const).map((wk) => (
                        <button
                          key={wk}
                          type="button"
                          onClick={() => setWeekFilter(wk)}
                          className={`px-2.5 py-1 text-[11px] font-mono border transition-colors whitespace-nowrap ${
                            weekFilter === wk
                              ? 'bg-[#F5C542] text-[#060B19] border-[#F5C542] font-semibold'
                              : 'bg-[#101B38] text-[#9FB1CC] border-[#1E2E54] hover:text-white'
                          }`}
                        >
                          {wk === 0 ? 'All 4 Weeks' : `Week ${wk}`}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setAutoOrbit((prev) => !prev)}
                        className={`px-2.5 py-1 text-[11px] font-mono border whitespace-nowrap ${
                          autoOrbit
                            ? 'bg-[#162447] text-[#F5C542] border-[#F5C542]/60'
                            : 'bg-[#101B38] text-[#9FB1CC] border-[#1E2E54]'
                        }`}
                      >
                        Orbit: {autoOrbit ? 'On' : 'Off'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setStreamFlow((prev) => !prev)}
                        className={`px-2.5 py-1 text-[11px] font-mono border whitespace-nowrap ${
                          streamFlow
                            ? 'bg-[#162447] text-[#38BDF8] border-[#38BDF8]/60'
                            : 'bg-[#101B38] text-[#9FB1CC] border-[#1E2E54]'
                        }`}
                      >
                        River Flow: {streamFlow ? 'On' : 'Off'}
                      </button>
                      <button
                        type="button"
                        onClick={() => resetCameraRef.current?.()}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono bg-[#101B38] text-[#E2E8F0] border border-[#1E2E54] hover:border-[#3B5284] whitespace-nowrap"
                      >
                        <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        <span>Reset</span>
                      </button>
                    </div>
                  </div>

                  {/* Row 2: 12 Fruit Selector Strip */}
                  <div className="flex flex-wrap items-center gap-1 pt-2 border-t border-[#1E2E54]">
                    {TWELVE_FRUITS.map((f) => {
                      const active = f.id === selectedFruitId;
                      const mat = Boolean(maturedFruits[f.id]);
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => onSelectFruit(f.id)}
                          className={`px-2 py-1 text-[11px] font-mono border transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-[#F5C542] text-[#060B19] border-[#F5C542] font-semibold'
                              : mat
                                ? 'bg-[#0A261E] text-[#34D399] border-[#34D399]/50'
                                : 'bg-[#050914] text-[#9FB1CC] border-[#1E2E54] hover:text-white'
                          }`}
                        >
                          {f.id}. {f.shortName}
                          {mat ? ' ✓' : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Legend Bar */}
          <div className="px-4 py-2.5 bg-[#0B1329] border-t border-[#1E2E54] flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[#9FB1CC]">
            <div className="flex flex-wrap items-center gap-4">
              <span>Crown: Sovereign Source (Rev 22:1–2)</span>
              <span className="text-[#F5C542]">08:00 Gold: Insight (1, 4, 7, 10)</span>
              <span className="text-[#38BDF8]">
                13:00 Cyan: Responsibility (2, 5, 8, 11)
              </span>
              <span className="text-[#34D399]">20:00 Emerald: Maturity (3, 6, 9, 12)</span>
            </div>
          </div>
        </div>

        {/* Selected Fruit Telemetry & Growth Dimension Inspector */}
        <aside
          aria-label="Selected Fruit Telemetry"
          className={`lg:col-span-4 hc-surface border p-6 flex flex-col justify-between space-y-6 ${
            selectedFruit.id === 12
              ? 'bg-[#FEF3C7]/35 dark:bg-[#16203A] border-[#B45309] dark:border-[#F5C542]'
              : 'bg-white dark:bg-[#101B38] border-[#E5DFD5] dark:border-[#1E2E54]'
          }`}
        >
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <FruitGlyph
                  fruitId={selectedFruit.id}
                  slot={selectedFruit.slot}
                  size="lg"
                  matured={isMatured}
                />
                <div>
                  <p className="text-xs font-mono text-[#B45309] dark:text-[#F5C542]">
                    WEEK {selectedFruit.week} · {slotTime}{' '}
                    {selectedFruit.slot.toUpperCase()} DROP
                  </p>
                  <h2 className="text-2xl font-serif font-semibold">
                    {selectedFruit.name}
                  </h2>
                </div>
              </div>
              <span className="text-xs font-mono text-[#57534E] dark:text-[#9FB1CC]">
                {isMatured ? 'MATURED ✓' : `FRUIT ${selectedFruit.id}/12`}
              </span>
            </div>

            <p className="text-sm text-[#44403C] dark:text-[#E2E8F0]">
              {selectedFruit.focus}
            </p>

            {/* Growth Dimension Classification */}
            <div className="p-4 bg-[#FBF9F5] dark:bg-[#050914] border border-[#E5DFD5] dark:border-[#1E2E54] space-y-2.5 text-xs">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-[#B45309] dark:text-[#F5C542]">
                  GROWTH AREA
                </span>
                <span className="font-semibold text-[#1C1917] dark:text-white">
                  Area of {selectedFruit.dimension} · {selectedFruit.dimensionSubtitle}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-[#0369A1] dark:text-[#38BDF8]">
                  SOURCE
                </span>
                <span className="text-right text-[#44403C] dark:text-[#E2E8F0]">
                  {selectedFruit.scriptureRef}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-[#15803D] dark:text-[#34D399]">
                  ACTIVE STREAM
                </span>
                <span className="text-right text-[#44403C] dark:text-[#E2E8F0]">
                  {slotBook?.title}
                </span>
              </div>
            </div>

            {/* Builder Witness & Scripture */}
            <div className="space-y-3 pt-2 border-t border-[#E5DFD5] dark:border-[#1E2E54]">
              <div>
                <p className="text-xs font-mono text-[#78716C] dark:text-[#9FB1CC]">
                  BUILDER / THINKER WITNESS
                </p>
                <blockquote className="mt-1 text-sm font-serif italic text-[#1C1917] dark:text-[#F8FAFC]">
                  “{selectedFruit.builderQuote}”
                </blockquote>
                <p className="text-xs text-[#78716C] dark:text-[#9FB1CC] mt-0.5">
                  — {selectedFruit.builderAuthor}
                </p>
              </div>

              <div>
                <p className="text-xs font-mono text-[#0369A1] dark:text-[#38BDF8]">
                  SACRED HEADWATER ({selectedFruit.scriptureRef})
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#44403C] dark:text-[#E2E8F0]">
                  “{selectedFruit.scriptureText}”
                </p>
              </div>

              <div>
                <p className="text-xs font-mono text-[#15803D] dark:text-[#34D399]">
                  BEAR FRUIT ACTION
                </p>
                <p className="mt-1 text-xs leading-relaxed font-medium text-[#1C1917] dark:text-white">
                  {selectedFruit.bearFruit}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[#E5DFD5] dark:border-[#1E2E54]">
            <button
              type="button"
              onClick={() => onToggleFruitMatured(selectedFruit.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                isMatured
                  ? 'bg-[#15803D] text-white dark:bg-[#34D399] dark:text-[#060B19]'
                  : 'bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F5C542] dark:text-[#060B19]'
              }`}
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isMatured ? 'Fruit Matured' : 'Mark Fruit Matured'}</span>
            </button>

            <button
              type="button"
              onClick={() => onSaveFruitToArchive(selectedFruit.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#D6CEBE] dark:border-[#3B5284] hover:bg-[#F4EFE7] dark:hover:bg-[#162447] whitespace-nowrap"
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Save to Ledger</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onReadAloud(
                  `${selectedFruit.name}. Area of ${selectedFruit.dimension}. ${selectedFruit.builderQuote}. Scripture from ${selectedFruit.scriptureRef}: ${selectedFruit.scriptureText}. Bear fruit action: ${selectedFruit.bearFruit}`
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#D6CEBE] dark:border-[#3B5284] hover:bg-[#F4EFE7] dark:hover:bg-[#162447] whitespace-nowrap"
            >
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Listen</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
