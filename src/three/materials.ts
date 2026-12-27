import * as THREE from 'three';
import { PaintColorId } from '../types/vehicle';
import { PAINT_OPTIONS } from '../data/twingoParts';

export interface MaterialLibrary {
  paint: THREE.MeshPhysicalMaterial;
  paintXray: THREE.MeshPhysicalMaterial;
  glass: THREE.MeshPhysicalMaterial;
  glassXray: THREE.MeshPhysicalMaterial;
  blackTrim: THREE.MeshStandardMaterial;
  glossBlack: THREE.MeshPhysicalMaterial;
  chrome: THREE.MeshStandardMaterial;
  castIron: THREE.MeshStandardMaterial;
  aluminum: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  rubber: THREE.MeshStandardMaterial;
  tyreRubber: THREE.MeshStandardMaterial;
  alloyRim: THREE.MeshStandardMaterial;
  brakeRotor: THREE.MeshStandardMaterial;
  brakeCaliper: THREE.MeshStandardMaterial;
  copperBrass: THREE.MeshStandardMaterial;
  exhaustSteel: THREE.MeshStandardMaterial;
  springRed: THREE.MeshStandardMaterial;
  coolantYellowGreen: THREE.MeshPhysicalMaterial;
  plasticReservoir: THREE.MeshPhysicalMaterial;
  yellowCap: THREE.MeshStandardMaterial;
  redPlastic: THREE.MeshStandardMaterial;
  headlampLens: THREE.MeshPhysicalMaterial;
  tailLampRed: THREE.MeshPhysicalMaterial;
  interiorDark: THREE.MeshStandardMaterial;
  radiatorCore: THREE.MeshStandardMaterial;
  beltRubber: THREE.MeshStandardMaterial;
  wireEdge: THREE.LineBasicMaterial;
  coolantHose: THREE.MeshStandardMaterial;
  kuniferBrakeLine: THREE.MeshStandardMaterial;
  fuelLineNylon: THREE.MeshStandardMaterial;
  fuelQuickClip: THREE.MeshStandardMaterial;
  acAluminumPipe: THREE.MeshStandardMaterial;
  bluePortCap: THREE.MeshStandardMaterial;
  vacuumHose: THREE.MeshStandardMaterial;
  sensorAccent: THREE.MeshStandardMaterial;
  wireLoom: THREE.MeshStandardMaterial;
  heatShield: THREE.MeshStandardMaterial;
  setPaintColor: (colorId: PaintColorId) => void;
  dispose: () => void;
}

function createTyreTreadTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1b1e23';
  ctx.fillRect(0, 0, 256, 256);

  // Longitudinal rain channels
  ctx.fillStyle = '#0e1013';
  [54, 112, 144, 202].forEach((x) => {
    ctx.fillRect(x, 0, 12, 256);
  });

  // Angled shoulder sipes
  ctx.strokeStyle = '#101216';
  ctx.lineWidth = 5;
  for (let y = -32; y < 288; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(54, y + 14);
    ctx.moveTo(256, y);
    ctx.lineTo(202, y + 14);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 6);
  return tex;
}

function createRadiatorFinTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#6f7b87';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#2d333b';
  for (let y = 0; y < 128; y += 6) {
    ctx.fillRect(0, y, 128, 2);
  }
  ctx.fillStyle = '#47505a';
  for (let x = 0; x < 128; x += 8) {
    ctx.fillRect(x, 0, 2, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  return tex;
}

function createBrakeRotorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#8b95a0';
  ctx.fillRect(0, 0, 256, 256);

  const cx = 128;
  const cy = 128;
  for (let r = 46; r < 122; r += 3) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = r % 6 === 0 ? '#a4aeb9' : '#737d88';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  // Hub hat center
  ctx.beginPath();
  ctx.arc(cx, cy, 46, 0, Math.PI * 2);
  ctx.fillStyle = '#464d56';
  ctx.fill();

  return new THREE.CanvasTexture(canvas);
}

export function createMaterialLibrary(initialPaint: PaintColorId = 'blue'): MaterialLibrary {
  const initialHex = PAINT_OPTIONS.find((p) => p.id === initialPaint)?.hex ?? '#1d5fa7';
  const treadTex = createTyreTreadTexture();
  const radTex = createRadiatorFinTexture();
  const rotorTex = createBrakeRotorTexture();

  const paint = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialHex),
    metalness: 0.32,
    roughness: 0.24,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const paintXray = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#38bdf8'),
    emissive: new THREE.Color('#0c4a6e'),
    emissiveIntensity: 0.35,
    metalness: 0.1,
    roughness: 0.15,
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const glass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#132234'),
    metalness: 0.1,
    roughness: 0.06,
    transmission: 0.42,
    transparent: true,
    opacity: 0.68,
    ior: 1.5,
  });

  const glassXray = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#7dd3fc'),
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
    roughness: 0.2,
  });

  const blackTrim = new THREE.MeshStandardMaterial({
    color: '#1e242c',
    roughness: 0.72,
    metalness: 0.12,
  });

  const glossBlack = new THREE.MeshPhysicalMaterial({
    color: '#10141a',
    roughness: 0.18,
    metalness: 0.2,
    clearcoat: 0.9,
  });

  const chrome = new THREE.MeshStandardMaterial({
    color: '#e5ebf2',
    metalness: 0.95,
    roughness: 0.12,
  });

  const castIron = new THREE.MeshStandardMaterial({
    color: '#3c434d',
    metalness: 0.58,
    roughness: 0.68,
  });

  const aluminum = new THREE.MeshStandardMaterial({
    color: '#bcc6d1',
    metalness: 0.78,
    roughness: 0.32,
  });

  const darkSteel = new THREE.MeshStandardMaterial({
    color: '#2d3540',
    metalness: 0.7,
    roughness: 0.42,
  });

  const rubber = new THREE.MeshStandardMaterial({
    color: '#1b1f25',
    roughness: 0.88,
    metalness: 0.05,
  });

  const tyreRubber = new THREE.MeshStandardMaterial({
    color: '#20242a',
    map: treadTex,
    roughness: 0.86,
    metalness: 0.04,
  });

  const alloyRim = new THREE.MeshStandardMaterial({
    color: '#cfd7e0',
    metalness: 0.85,
    roughness: 0.2,
  });

  const brakeRotor = new THREE.MeshStandardMaterial({
    color: '#b4bec8',
    map: rotorTex,
    metalness: 0.82,
    roughness: 0.34,
  });

  const brakeCaliper = new THREE.MeshStandardMaterial({
    color: '#d9383a',
    metalness: 0.35,
    roughness: 0.38,
  });

  const copperBrass = new THREE.MeshStandardMaterial({
    color: '#d49a45',
    metalness: 0.84,
    roughness: 0.28,
  });

  const exhaustSteel = new THREE.MeshStandardMaterial({
    color: '#8f9399',
    metalness: 0.72,
    roughness: 0.48,
  });

  const springRed = new THREE.MeshStandardMaterial({
    color: '#2563eb',
    metalness: 0.42,
    roughness: 0.35,
  });

  const coolantYellowGreen = new THREE.MeshPhysicalMaterial({
    color: '#c9f227',
    emissive: '#4d6b05',
    emissiveIntensity: 0.3,
    roughness: 0.15,
    transparent: true,
    opacity: 0.88,
  });

  const plasticReservoir = new THREE.MeshPhysicalMaterial({
    color: '#e5ecf0',
    roughness: 0.35,
    transparent: true,
    opacity: 0.5,
  });

  const yellowCap = new THREE.MeshStandardMaterial({
    color: '#facc15',
    roughness: 0.4,
    metalness: 0.05,
  });

  const redPlastic = new THREE.MeshStandardMaterial({
    color: '#dc2626',
    roughness: 0.42,
    metalness: 0.08,
  });

  const headlampLens = new THREE.MeshPhysicalMaterial({
    color: '#f4f9ff',
    emissive: '#dbeafe',
    emissiveIntensity: 0.35,
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.85,
  });

  const tailLampRed = new THREE.MeshPhysicalMaterial({
    color: '#dc1e2a',
    emissive: '#7f1d1d',
    emissiveIntensity: 0.45,
    roughness: 0.14,
    clearcoat: 0.8,
  });

  const interiorDark = new THREE.MeshStandardMaterial({
    color: '#1d222b',
    roughness: 0.85,
    metalness: 0.05,
  });

  const radiatorCore = new THREE.MeshStandardMaterial({
    color: '#8c97a3',
    map: radTex,
    metalness: 0.72,
    roughness: 0.42,
  });

  const beltRubber = new THREE.MeshStandardMaterial({
    color: '#252930',
    roughness: 0.92,
    metalness: 0.04,
  });

  const wireEdge = new THREE.LineBasicMaterial({
    color: '#38bdf8',
    transparent: true,
    opacity: 0.32,
  });

  const coolantHose = new THREE.MeshStandardMaterial({
    color: '#1b353d',
    roughness: 0.72,
    metalness: 0.08,
  });

  const kuniferBrakeLine = new THREE.MeshStandardMaterial({
    color: '#d49b4b',
    metalness: 0.86,
    roughness: 0.26,
  });

  const fuelLineNylon = new THREE.MeshStandardMaterial({
    color: '#1f2933',
    roughness: 0.55,
    metalness: 0.15,
  });

  const fuelQuickClip = new THREE.MeshStandardMaterial({
    color: '#22c55e',
    roughness: 0.42,
    metalness: 0.08,
  });

  const acAluminumPipe = new THREE.MeshStandardMaterial({
    color: '#dbe4ee',
    metalness: 0.9,
    roughness: 0.2,
  });

  const bluePortCap = new THREE.MeshStandardMaterial({
    color: '#2563eb',
    roughness: 0.38,
    metalness: 0.08,
  });

  const vacuumHose = new THREE.MeshStandardMaterial({
    color: '#262b34',
    roughness: 0.82,
    metalness: 0.06,
  });

  const sensorAccent = new THREE.MeshStandardMaterial({
    color: '#06b6d4',
    emissive: '#083344',
    emissiveIntensity: 0.35,
    roughness: 0.38,
    metalness: 0.25,
  });

  const wireLoom = new THREE.MeshStandardMaterial({
    color: '#171b22',
    roughness: 0.9,
    metalness: 0.05,
  });

  const heatShield = new THREE.MeshStandardMaterial({
    color: '#aab4bf',
    metalness: 0.82,
    roughness: 0.42,
    side: THREE.DoubleSide,
  });

  const allMaterials = [
    paint,
    paintXray,
    glass,
    glassXray,
    blackTrim,
    glossBlack,
    chrome,
    castIron,
    aluminum,
    darkSteel,
    rubber,
    tyreRubber,
    alloyRim,
    brakeRotor,
    brakeCaliper,
    copperBrass,
    exhaustSteel,
    springRed,
    coolantYellowGreen,
    plasticReservoir,
    yellowCap,
    redPlastic,
    headlampLens,
    tailLampRed,
    interiorDark,
    radiatorCore,
    beltRubber,
    wireEdge,
    coolantHose,
    kuniferBrakeLine,
    fuelLineNylon,
    fuelQuickClip,
    acAluminumPipe,
    bluePortCap,
    vacuumHose,
    sensorAccent,
    wireLoom,
    heatShield,
  ];

  return {
    paint,
    paintXray,
    glass,
    glassXray,
    blackTrim,
    glossBlack,
    chrome,
    castIron,
    aluminum,
    darkSteel,
    rubber,
    tyreRubber,
    alloyRim,
    brakeRotor,
    brakeCaliper,
    copperBrass,
    exhaustSteel,
    springRed,
    coolantYellowGreen,
    plasticReservoir,
    yellowCap,
    redPlastic,
    headlampLens,
    tailLampRed,
    interiorDark,
    radiatorCore,
    beltRubber,
    wireEdge,
    coolantHose,
    kuniferBrakeLine,
    fuelLineNylon,
    fuelQuickClip,
    acAluminumPipe,
    bluePortCap,
    vacuumHose,
    sensorAccent,
    wireLoom,
    heatShield,
    setPaintColor(colorId: PaintColorId) {
      const hex = PAINT_OPTIONS.find((p) => p.id === colorId)?.hex ?? '#1d5fa7';
      paint.color.set(hex);
      paint.metalness = colorId === 'white' ? 0.14 : 0.34;
    },
    dispose() {
      treadTex.dispose();
      radTex.dispose();
      rotorTex.dispose();
      allMaterials.forEach((m) => m.dispose());
    },
  };
}
