import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  BodyDisplayMode,
  CameraPreset,
  PaintColorId,
  SystemId,
  VehiclePart,
} from '../types/vehicle';
import { SYSTEMS } from '../data/twingoParts';
import { createMaterialLibrary, MaterialLibrary } from '../three/materials';
import { buildTwingoCar, buildWorkshopFloor, TwingoRig } from '../three/buildTwingo';

interface CarViewportProps {
  parts: VehiclePart[];
  bodyMode: BodyDisplayMode;
  paintColor: PaintColorId;
  explodeAmount: number; // 0..1
  bonnetOpen: boolean;
  showLabels: boolean;
  visibleSystems: Record<SystemId, boolean>;
  selectedPartId: string | null;
  isolatedPartId: string | null;
  cameraGoal: { position: [number, number, number]; target: [number, number, number]; seq: number } | null;
  studiedPartIds: Set<string>;
  onSelectPart: (partId: string | null) => void;
  onPresetSelect: (preset: CameraPreset) => void;
  presets: CameraPreset[];
}

interface ProjectedLabel {
  id: string;
  shortName: string;
  systemColor: string;
  x: number;
  y: number;
  visible: boolean;
  studied: boolean;
}

export const CarViewport: React.FC<CarViewportProps> = ({
  parts,
  bodyMode,
  paintColor,
  explodeAmount,
  bonnetOpen,
  showLabels,
  visibleSystems,
  selectedPartId,
  isolatedPartId,
  cameraGoal,
  studiedPartIds,
  onSelectPart,
  onPresetSelect,
  presets,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredPartId, setHoveredPartId] = useState<string | null>(null);
  const [labels, setLabels] = useState<ProjectedLabel[]>([]);

  // Refs for smooth animation inside RAF without tearing down Three.js context
  const rigRef = useRef<TwingoRig | null>(null);
  const matsRef = useRef<MaterialLibrary | null>(null);
  const stateRef = useRef({
    explodeTarget: explodeAmount,
    explodeCurrent: explodeAmount,
    bonnetTarget: bonnetOpen ? 1 : 0,
    bonnetCurrent: bonnetOpen ? 1 : 0,
    bodyMode,
    visibleSystems,
    selectedPartId,
    hoveredPartId: null as string | null,
    isolatedPartId,
    showLabels,
    studiedPartIds,
  });

  const camAnimRef = useRef<{
    active: boolean;
    targetPos: THREE.Vector3;
    targetLook: THREE.Vector3;
  }>({
    active: false,
    targetPos: new THREE.Vector3(3.2, 1.85, 3.35),
    targetLook: new THREE.Vector3(0, 0.62, 0.05),
  });

  // Keep refs synced with props
  useEffect(() => {
    stateRef.current.explodeTarget = explodeAmount;
    stateRef.current.bonnetTarget = bonnetOpen ? 1 : 0;
    stateRef.current.bodyMode = bodyMode;
    stateRef.current.visibleSystems = visibleSystems;
    stateRef.current.selectedPartId = selectedPartId;
    stateRef.current.hoveredPartId = hoveredPartId;
    stateRef.current.isolatedPartId = isolatedPartId;
    stateRef.current.showLabels = showLabels;
    stateRef.current.studiedPartIds = studiedPartIds;

    rigRef.current?.updateVisualState({
      bodyMode,
      visibleSystems,
      selectedPartId,
      hoveredPartId,
      isolatedPartId,
    });
  }, [
    explodeAmount,
    bonnetOpen,
    bodyMode,
    visibleSystems,
    selectedPartId,
    hoveredPartId,
    isolatedPartId,
    showLabels,
    studiedPartIds,
  ]);

  useEffect(() => {
    matsRef.current?.setPaintColor(paintColor);
  }, [paintColor]);

  useEffect(() => {
    if (!cameraGoal) return;
    camAnimRef.current.targetPos.set(...cameraGoal.position);
    camAnimRef.current.targetLook.set(...cameraGoal.target);
    camAnimRef.current.active = true;
  }, [cameraGoal]);

  // Main Three.js lifecycle
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0a0f18');
    scene.fog = new THREE.Fog('#0a0f18', 10, 22);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.08, 60);
    camera.position.set(3.2, 1.85, 3.35);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Realistic workshop studio reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Lighting rig (overhead workshop softbox + rim + warm fill)
    const hemi = new THREE.HemisphereLight('#c8def6', '#1e2633', 0.65);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff8eb', 2.2);
    keyLight.position.set(4.5, 7.2, 4.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -3.5;
    keyLight.shadow.camera.right = 3.5;
    keyLight.shadow.camera.top = 3.5;
    keyLight.shadow.camera.bottom = -3.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#60a5fa', 0.9);
    rimLight.position.set(-4.8, 3.5, -4.2);
    scene.add(rimLight);

    // Floor & Car Rig
    const floor = buildWorkshopFloor();
    scene.add(floor);

    const mats = createMaterialLibrary(paintColor);
    matsRef.current = mats;
    const rig = buildTwingoCar(parts, mats);
    rigRef.current = rig;
    scene.add(rig.root);

    rig.updateVisualState({
      bodyMode: stateRef.current.bodyMode,
      visibleSystems: stateRef.current.visibleSystems,
      selectedPartId: stateRef.current.selectedPartId,
      hoveredPartId: null,
      isolatedPartId: stateRef.current.isolatedPartId,
    });

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.target.set(0, 0.62, 0.05);
    controls.minDistance = 0.85;
    controls.maxDistance = 11;
    controls.maxPolarAngle = Math.PI / 2 - 0.015; // keep above floor

    // Stop camera fly-to if user drags manually
    const onControlStart = () => {
      camAnimRef.current.active = false;
    };
    controls.addEventListener('start', onControlStart);

    // Raycasting for hover & click selection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const pickPartAtEvent = (ev: PointerEvent): string | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const intersects = raycaster.intersectObjects(rig.root.children, true);
      const isXray = stateRef.current.bodyMode === 'xray';

      // In X-Ray mode, prefer clicking mechanical parts THROUGH the translucent outer body!
      for (const hit of intersects) {
        if (hit.object.userData?.isXrayEdge) continue;
        const pid = hit.object.userData?.partId as string | undefined;
        if (!pid) continue;
        const entry = rig.parts.get(pid);
        if (!entry || !entry.group.visible) continue;
        if (isXray && entry.isBodyExterior) continue;
        return pid;
      }

      // Fallback if user actually clicked exterior shell in X-Ray mode with nothing behind
      for (const hit of intersects) {
        if (hit.object.userData?.isXrayEdge) continue;
        const pid = hit.object.userData?.partId as string | undefined;
        if (!pid) continue;
        const entry = rig.parts.get(pid);
        if (entry && entry.group.visible) return pid;
      }
      return null;
    };

    const onPointerMove = (ev: PointerEvent) => {
      const hitId = pickPartAtEvent(ev);
      if (hitId !== stateRef.current.hoveredPartId) {
        stateRef.current.hoveredPartId = hitId;
        setHoveredPartId(hitId);
        renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      }
    };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
    };

    const onPointerUp = (ev: PointerEvent) => {
      const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      if (dist > 6) return; // User was orbiting, not clicking
      const hitId = pickPartAtEvent(ev);
      if (hitId) {
        onSelectPart(hitId);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Resize observer
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(100, entry.contentRect.width);
        const h = Math.max(100, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    ro.observe(container);

    // Precompute system colors map
    const sysColorMap = new Map(SYSTEMS.map((s) => [s.id, s.color]));
    const tempVec = new THREE.Vector3();

    let rafId = 0;
    let frameCounter = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      frameCounter++;

      // Smooth Exploded View lerp
      const s = stateRef.current;
      s.explodeCurrent += (s.explodeTarget - s.explodeCurrent) * 0.12;
      if (Math.abs(s.explodeTarget - s.explodeCurrent) < 0.0005) {
        s.explodeCurrent = s.explodeTarget;
      }

      // Smooth Bonnet open rotation (pivots upward ~48 deg!)
      s.bonnetCurrent += (s.bonnetTarget - s.bonnetCurrent) * 0.12;
      rig.bonnetPivot.rotation.x = -s.bonnetCurrent * 0.84;

      // Apply exploded offsets to every part group
      rig.parts.forEach((entry) => {
        entry.group.position.copy(entry.basePosition).addScaledVector(entry.explodeOffset, s.explodeCurrent);
      });

      // Smooth Camera Fly-To
      if (camAnimRef.current.active) {
        camera.position.lerp(camAnimRef.current.targetPos, 0.09);
        controls.target.lerp(camAnimRef.current.targetLook, 0.09);
        if (
          camera.position.distanceTo(camAnimRef.current.targetPos) < 0.025 &&
          controls.target.distanceTo(camAnimRef.current.targetLook) < 0.025
        ) {
          camAnimRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // Update projected 2D callout badges every 2nd frame when labels enabled
      if (s.showLabels && frameCounter % 2 === 0) {
        const w = container.clientWidth;
        const h = container.clientHeight;
        const projected: ProjectedLabel[] = [];

        for (const p of parts) {
          const entry = rig.parts.get(p.id);
          if (!entry || !entry.group.visible) continue;
          if (s.isolatedPartId && s.isolatedPartId !== p.id) continue;
          // In solid paint mode, don't clutter with buried interior labels unless selected or bonnet open
          if (
            s.bodyMode === 'solid' &&
            !entry.isBodyExterior &&
            s.explodeCurrent < 0.15 &&
            p.id !== s.selectedPartId &&
            !(s.bonnetCurrent > 0.3 && (p.system === 'engine' || p.id === 'battery-12v' || p.id === 'coolant-expansion'))
          ) {
            continue;
          }

          tempVec.set(...p.anchor).addScaledVector(entry.explodeOffset, s.explodeCurrent);
          tempVec.project(camera);

          const inFront = tempVec.z < 1;
          const sx = (tempVec.x * 0.5 + 0.5) * w;
          const sy = (-tempVec.y * 0.5 + 0.5) * h;

          if (inFront && sx > 32 && sx < w - 32 && sy > 32 && sy < h - 56) {
            projected.push({
              id: p.id,
              shortName: p.shortName,
              systemColor: sysColorMap.get(p.system) ?? '#38bdf8',
              x: sx,
              y: sy,
              visible: true,
              studied: s.studiedPartIds.has(p.id),
            });
          }
        }
        setLabels(projected);
      } else if (!s.showLabels && frameCounter % 10 === 0) {
        setLabels((prev) => (prev.length > 0 ? [] : prev));
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      envTarget.dispose();
      mats.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hoveredPart = hoveredPartId ? parts.find((p) => p.id === hoveredPartId) : null;

  return (
    <div className="viewport-root" ref={containerRef}>
      {/* Interactive 3D Projected Part Pins */}
      {showLabels && (
        <div className="pin-layer" aria-hidden="false">
          {labels.map((lbl) => {
            const isSel = lbl.id === selectedPartId;
            const isHov = lbl.id === hoveredPartId;
            return (
              <button
                key={lbl.id}
                type="button"
                className={`part-pin ${isSel ? 'selected' : ''} ${isHov ? 'hovered' : ''} ${
                  lbl.studied ? 'studied' : ''
                }`}
                style={{
                  transform: `translate(${lbl.x}px, ${lbl.y}px) translate(-50%, -50%)`,
                  ['--pin-color' as string]: lbl.systemColor,
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectPart(lbl.id);
                }}
                onMouseEnter={() => setHoveredPartId(lbl.id)}
                onMouseLeave={() => setHoveredPartId(null)}
              >
                <span className="pin-dot" />
                <span className="pin-label">{lbl.shortName}</span>
                {lbl.studied && <span className="pin-check">✓</span>}
              </button>
            );
          })}
        </div>
      )}

      {/* Subtle Hover Tooltip Banner */}
      {hoveredPart && (
        <div className="hover-hud">
          <span className="hover-code">{hoveredPart.code}</span>
          <span className="hover-name">{hoveredPart.name}</span>
          <span className="hover-hint">Click to inspect &amp; study</span>
        </div>
      )}

      {/* Bottom Camera Presets Dock */}
      <div className="camera-dock">
        <span className="dock-label">CAMERA</span>
        <div className="dock-buttons">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="dock-btn"
              onClick={() => onPresetSelect(preset)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom-left Viewport Controls Hint */}
      <div className="controls-hint">
        <span>Drag: Orbit</span>
        <span>•</span>
        <span>Right-Drag: Pan</span>
        <span>•</span>
        <span>Scroll: Zoom</span>
        <span>•</span>
        <span>Click Part: Inspect</span>
      </div>
    </div>
  );
};
