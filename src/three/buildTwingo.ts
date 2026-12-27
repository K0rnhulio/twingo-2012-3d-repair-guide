import * as THREE from 'three';
import { BodyDisplayMode, SystemId, VehiclePart } from '../types/vehicle';
import { MaterialLibrary } from './materials';

export interface BuiltPartEntry {
  partId: string;
  system: SystemId;
  group: THREE.Group;
  basePosition: THREE.Vector3;
  explodeOffset: THREE.Vector3;
  isBodyExterior: boolean;
  /** References for clean material restoration across X-Ray / Isolate / Highlight */
  meshes: THREE.Mesh[];
  originalMaterials: Map<THREE.Mesh, THREE.Material | THREE.Material[]>;
  xrayEdges: THREE.LineSegments[];
}

export interface TwingoRig {
  root: THREE.Group;
  parts: Map<string, BuiltPartEntry>;
  bonnetPivot: THREE.Group;
  updateVisualState: (opts: {
    bodyMode: BodyDisplayMode;
    visibleSystems: Record<SystemId, boolean>;
    selectedPartId: string | null;
    hoveredPartId: string | null;
    isolatedPartId: string | null;
  }) => void;
}

/** Helper to create a helical coil spring mesh via TubeGeometry */
function createCoilSpring(
  radius: number,
  height: number,
  turns: number,
  wireRadius: number,
  material: THREE.Material
): THREE.Mesh {
  const points: THREE.Vector3[] = [];
  const samples = turns * 18;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const angle = t * turns * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(angle) * radius, (t - 0.5) * height, Math.sin(angle) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, samples, wireRadius, 8, false);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  return mesh;
}

/** Helper to create a smooth curved tube from control points */
function createPipe(
  coords: [number, number, number][],
  radius: number,
  material: THREE.Material,
  tubularSegments = 36
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(coords.map((c) => new THREE.Vector3(c[0], c[1], c[2])));
  const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, 12, false);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  return mesh;
}

/** Helper to create Renault diamond emblem */
function createRenaultDiamond(scale: number, material: THREE.Material): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.58 * scale);
  shape.lineTo(0.36 * scale, 0);
  shape.lineTo(0, -0.58 * scale);
  shape.lineTo(-0.36 * scale, 0);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(0, 0.3 * scale);
  hole.lineTo(0.17 * scale, 0);
  hole.lineTo(0, -0.3 * scale);
  hole.lineTo(-0.17 * scale, 0);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.022 * scale,
    bevelEnabled: true,
    bevelThickness: 0.006 * scale,
    bevelSize: 0.006 * scale,
    bevelSegments: 2,
  });
  geo.center();
  return new THREE.Mesh(geo, material);
}

/** Create one detailed 15" 4x100 alloy wheel + grooved tyre */
function createWheelAssembly(mats: MaterialLibrary, sideSign: 1 | -1): THREE.Group {
  const wheel = new THREE.Group();

  // Tyre (outer radius 0.295 m, width 0.185 m -> 185/55 R15!)
  const tyreGeo = new THREE.CylinderGeometry(0.295, 0.295, 0.185, 36, 1, false);
  tyreGeo.rotateZ(Math.PI / 2);
  const tyre = new THREE.Mesh(tyreGeo, mats.tyreRubber);
  tyre.castShadow = true;
  tyre.receiveShadow = true;
  wheel.add(tyre);

  // Outer sidewall bevel ring
  const sidewallGeo = new THREE.TorusGeometry(0.235, 0.056, 14, 36);
  sidewallGeo.rotateY(Math.PI / 2);
  const swOut = new THREE.Mesh(sidewallGeo, mats.rubber);
  swOut.position.x = sideSign * 0.045;
  wheel.add(swOut);
  const swIn = new THREE.Mesh(sidewallGeo, mats.rubber);
  swIn.position.x = -sideSign * 0.045;
  wheel.add(swIn);

  // Alloy barrel
  const rimBarrelGeo = new THREE.CylinderGeometry(0.195, 0.195, 0.19, 28);
  rimBarrelGeo.rotateZ(Math.PI / 2);
  const rimBarrel = new THREE.Mesh(rimBarrelGeo, mats.darkSteel);
  wheel.add(rimBarrel);

  // Outer machined rim lip
  const rimLipGeo = new THREE.TorusGeometry(0.192, 0.015, 10, 32);
  rimLipGeo.rotateY(Math.PI / 2);
  const rimLip = new THREE.Mesh(rimLipGeo, mats.alloyRim);
  rimLip.position.x = sideSign * 0.086;
  wheel.add(rimLip);

  // Center hub cap + 4x100 lug bolts
  const hubGeo = new THREE.CylinderGeometry(0.055, 0.06, 0.028, 20);
  hubGeo.rotateZ(Math.PI / 2);
  const hub = new THREE.Mesh(hubGeo, mats.alloyRim);
  hub.position.x = sideSign * 0.078;
  wheel.add(hub);

  const boltGeo = new THREE.CylinderGeometry(0.0085, 0.0085, 0.016, 6);
  boltGeo.rotateZ(Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const bolt = new THREE.Mesh(boltGeo, mats.chrome);
    bolt.position.set(sideSign * 0.09, Math.cos(a) * 0.036, Math.sin(a) * 0.036);
    wheel.add(bolt);
  }

  // 8 sporty twin-spoke alloy spokes (Twingo Phase 2 style)
  const spokeGeo = new THREE.BoxGeometry(0.018, 0.145, 0.024);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI * 2) / 8;
    const spoke = new THREE.Mesh(spokeGeo, mats.alloyRim);
    spoke.position.set(sideSign * 0.078, Math.cos(a) * 0.118, Math.sin(a) * 0.118);
    spoke.rotation.x = a;
    wheel.add(spoke);
  }

  return wheel;
}

/** Build the workshop studio floor & bay markings */
export function buildWorkshopFloor(): THREE.Group {
  const floorGroup = new THREE.Group();

  // Epoxy floor slab
  const floorGeo = new THREE.CircleGeometry(14, 64);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    color: '#111722',
    roughness: 0.78,
    metalness: 0.12,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.receiveShadow = true;
  floorGroup.add(floor);

  // Subtle metric workshop grid
  const grid = new THREE.GridHelper(12, 24, '#24344c', '#182233');
  grid.position.y = 0.002;
  floorGroup.add(grid);

  // Yellow-amber garage bay rectangle outline around the Twingo footprint
  const bayPts = [
    new THREE.Vector3(-1.25, 0.006, -2.25),
    new THREE.Vector3(1.25, 0.006, -2.25),
    new THREE.Vector3(1.25, 0.006, 2.25),
    new THREE.Vector3(-1.25, 0.006, 2.25),
    new THREE.Vector3(-1.25, 0.006, -2.25),
  ];
  const bayLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(bayPts),
    new THREE.LineBasicMaterial({ color: '#eab308', transparent: true, opacity: 0.38 })
  );
  floorGroup.add(bayLine);

  // Front direction indicator chevron on floor
  const arrowPts = [
    new THREE.Vector3(-0.32, 0.006, 2.42),
    new THREE.Vector3(0, 0.006, 2.66),
    new THREE.Vector3(0.32, 0.006, 2.42),
  ];
  const arrowLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(arrowPts),
    new THREE.LineBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.45 })
  );
  floorGroup.add(arrowLine);

  return floorGroup;
}

/** Build the complete, true-scale 2012 Renault Twingo II Phase 2 1.2 16V D4F */
export function buildTwingoCar(partsData: VehiclePart[], mats: MaterialLibrary): TwingoRig {
  const root = new THREE.Group();
  const partMap = new Map<string, BuiltPartEntry>();
  const dataById = new Map(partsData.map((p) => [p.id, p]));

  const registerPart = (id: string, group: THREE.Group, isBodyExterior = false) => {
    const def = dataById.get(id);
    if (!def) return;
    group.name = `part:${id}`;

    const meshes: THREE.Mesh[] = [];
    const originalMaterials = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
    const xrayEdges: THREE.LineSegments[] = [];

    group.traverse((obj) => {
      obj.userData.partId = id;
      if (obj instanceof THREE.Mesh) {
        meshes.push(obj);
        originalMaterials.set(obj, obj.material);
        if (isBodyExterior && obj.geometry) {
          // Create crisp CAD wireframe edge overlay shown in X-Ray mode
          const edgesGeo = new THREE.EdgesGeometry(obj.geometry, 26);
          const line = new THREE.LineSegments(edgesGeo, mats.wireEdge);
          line.visible = false;
          line.userData.isXrayEdge = true;
          obj.add(line);
          xrayEdges.push(line);
        }
      }
    });

    root.add(group);
    partMap.set(id, {
      partId: id,
      system: def.system,
      group,
      basePosition: group.position.clone(),
      explodeOffset: new THREE.Vector3(...def.explodeOffset),
      isBodyExterior,
      meshes,
      originalMaterials,
      xrayEdges,
    });
  };

  const FRONT_Z = 1.14;
  const REAR_Z = -1.22;
  const AXLE_Y = 0.295;
  const TRACK_HALF = 0.72;

  // =========================================================================
  // 1. BODY SHELL (Monocoque 2012 Twingo II 3-Door Hatchback + Interior Ref)
  // =========================================================================
  const bodyGroup = new THREE.Group();
  {
    // Sculpted side-profile panels (left & right fenders + doors + rear quarters with wheel arch cutouts)
    const sideShape = new THREE.Shape();
    // 2D shape coordinates: x = Z (back to front), y = Y (height)
    sideShape.moveTo(-1.74, 0.34);
    sideShape.lineTo(-1.58, 0.25); // rear bumper lower corner
    // Rear wheel arch cutout around Z = -1.22
    sideShape.absarc(-1.22, 0.30, 0.34, Math.PI, 0, true);
    sideShape.lineTo(0.80, 0.24); // lower sill between wheels
    // Front wheel arch cutout around Z = +1.14
    sideShape.absarc(1.14, 0.30, 0.34, Math.PI, 0, true);
    sideShape.lineTo(1.62, 0.28); // front fender lower lip
    sideShape.lineTo(1.63, 0.76); // front wing nose
    sideShape.quadraticCurveTo(1.26, 0.90, 0.90, 0.95); // bonnet beltline edge
    sideShape.lineTo(0.36, 1.44); // steep Twingo A-pillar
    sideShape.quadraticCurveTo(-0.42, 1.49, -1.26, 1.43); // gently curved roof
    sideShape.lineTo(-1.60, 0.92); // steep C-pillar hatch opening
    sideShape.lineTo(-1.74, 0.72); // rear quarter tail
    sideShape.closePath();

    // Side window opening cutout so you can see inside the cabin!
    const winHole = new THREE.Path();
    winHole.moveTo(0.76, 0.98);
    winHole.lineTo(0.36, 1.37);
    winHole.lineTo(-1.14, 1.36);
    winHole.lineTo(-1.32, 0.98);
    winHole.closePath();
    sideShape.holes.push(winHole);

    const sideExtrude = new THREE.ExtrudeGeometry(sideShape, {
      depth: 0.13,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    // Rotate so shape's +X aligns with +Z (front) and depth goes along X
    sideExtrude.rotateY(-Math.PI / 2);

    const rightSide = new THREE.Mesh(sideExtrude, mats.paint);
    rightSide.position.x = 0.80;
    rightSide.castShadow = true;
    rightSide.receiveShadow = true;
    bodyGroup.add(rightSide);

    const leftSide = new THREE.Mesh(sideExtrude, mats.paint);
    leftSide.position.x = -0.67;
    leftSide.castShadow = true;
    leftSide.receiveShadow = true;
    bodyGroup.add(leftSide);

    // Roof panel spanning left-to-right
    const roofGeo = new THREE.BoxGeometry(1.38, 0.055, 1.62);
    const roof = new THREE.Mesh(roofGeo, mats.paint);
    roof.position.set(0, 1.45, -0.45);
    roof.castShadow = true;
    bodyGroup.add(roof);

    // Roof radio antenna (classic Twingo II front-center aerial!)
    const antBase = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.03, 12), mats.blackTrim);
    antBase.position.set(0, 1.485, 0.18);
    bodyGroup.add(antBase);
    const antMast = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.007, 0.34, 8), mats.blackTrim);
    antMast.position.set(0, 1.61, 0.06);
    antMast.rotation.x = -0.65;
    bodyGroup.add(antMast);

    // B-pillars & side windows glazing
    for (const s of [-1, 1] as const) {
      const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.09), mats.glossBlack);
      bPillar.position.set(s * 0.77, 1.18, -0.26);
      bodyGroup.add(bPillar);

      const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.38, 1.98), mats.glass);
      sideGlass.position.set(s * 0.75, 1.18, -0.28);
      bodyGroup.add(sideGlass);

      // Door handle
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.038, 0.14), mats.blackTrim);
      handle.position.set(s * 0.83, 0.84, -0.14);
      bodyGroup.add(handle);

      // Wing mirror arm + painted mirror cap
      const mirArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.055), mats.blackTrim);
      mirArm.position.set(s * 0.84, 0.99, 0.56);
      bodyGroup.add(mirArm);
      const mirCap = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 12), mats.paint);
      mirCap.scale.set(1.15, 0.82, 0.9);
      mirCap.position.set(s * 0.91, 1.01, 0.54);
      bodyGroup.add(mirCap);

      // Outer rear Phase 2 tail lamp section (mounted on body quarter panel)
      const outerTail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.16), mats.tailLampRed);
      outerTail.position.set(s * 0.68, 0.82, -1.69);
      bodyGroup.add(outerTail);
    }

    // Sloped Windscreen glass
    const windGeo = new THREE.BoxGeometry(1.36, 0.68, 0.022);
    const windscreen = new THREE.Mesh(windGeo, mats.glass);
    windscreen.position.set(0, 1.20, 0.63);
    windscreen.rotation.x = -0.82;
    bodyGroup.add(windscreen);

    // Wiper cowl / scuttle panel + twin wiper arms
    const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.06, 0.22), mats.blackTrim);
    cowl.position.set(0, 0.95, 0.86);
    bodyGroup.add(cowl);

    // Lower chassis floorpan & front firewall/bulkhead (gives authentic structural context!)
    const floorPan = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.045, 2.38), mats.darkSteel);
    floorPan.position.set(0, 0.27, -0.25);
    bodyGroup.add(floorPan);

    const firewall = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.58, 0.05), mats.darkSteel);
    firewall.position.set(0, 0.62, 0.72);
    bodyGroup.add(firewall);

    // Rear bumper cover integrated at bottom rear
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.34, 0.22), mats.paint);
    rearBumper.position.set(0, 0.43, -1.73);
    rearBumper.castShadow = true;
    bodyGroup.add(rearBumper);

    const rearDiffuser = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.10, 0.06), mats.blackTrim);
    rearDiffuser.position.set(0, 0.28, -1.83);
    bodyGroup.add(rearDiffuser);

    // Interior cabin silhouettes (dashboard w/ Twingo center speedo pod, steering wheel, seats)
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.26, 0.36), mats.interiorDark);
    dash.position.set(0, 0.82, 0.54);
    bodyGroup.add(dash);
    // Iconic Twingo center digital instrument pod!
    const centerPod = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.16), mats.glossBlack);
    centerPod.position.set(0, 0.98, 0.50);
    bodyGroup.add(centerPod);
    // Steering wheel (LHD left side X = -0.34)
    const stWheel = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 10, 24), mats.interiorDark);
    stWheel.position.set(-0.34, 0.92, 0.28);
    stWheel.rotation.x = 0.35;
    bodyGroup.add(stWheel);
    // Front & rear seats
    for (const sx of [-0.34, 0.34]) {
      const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.12, 0.46), mats.interiorDark);
      seatBase.position.set(sx, 0.48, -0.05);
      bodyGroup.add(seatBase);
      const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.11), mats.interiorDark);
      seatBack.position.set(sx, 0.80, -0.26);
      seatBack.rotation.x = -0.18;
      bodyGroup.add(seatBack);
    }
    const rearBench = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.14, 0.44), mats.interiorDark);
    rearBench.position.set(0, 0.52, -0.82);
    bodyGroup.add(rearBench);
    const rearBack = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.52, 0.12), mats.interiorDark);
    rearBack.position.set(0, 0.82, -1.04);
    rearBack.rotation.x = -0.16;
    bodyGroup.add(rearBack);
  }
  registerPart('body-shell', bodyGroup, true);

  // =========================================================================
  // 2. BONNET / HOOD (Pivots open on "Pop Bonnet"!)
  // =========================================================================
  const bonnetGroup = new THREE.Group();
  const bonnetPivot = new THREE.Group();
  bonnetPivot.position.set(0, 0.96, 0.91); // Rear hinge axis
  {
    const hoodShape = new THREE.Shape();
    hoodShape.moveTo(0, 0);
    hoodShape.quadraticCurveTo(0.36, -0.02, 0.72, -0.20);
    hoodShape.lineTo(0.70, -0.24);
    hoodShape.quadraticCurveTo(0.34, -0.06, 0, -0.045);
    hoodShape.closePath();

    const hoodGeo = new THREE.ExtrudeGeometry(hoodShape, {
      depth: 1.24,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    hoodGeo.rotateY(-Math.PI / 2);
    hoodGeo.translate(0.62, 0, 0);

    const hoodMesh = new THREE.Mesh(hoodGeo, mats.paint);
    hoodMesh.castShadow = true;
    hoodMesh.receiveShadow = true;
    bonnetPivot.add(hoodMesh);

    // Hood latch striker loop underneath front edge
    const striker = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.005, 8, 16), mats.chrome);
    striker.position.set(0, -0.21, 0.65);
    bonnetPivot.add(striker);
  }
  bonnetGroup.add(bonnetPivot);
  registerPart('bonnet-hood', bonnetGroup, true);

  // =========================================================================
  // 3. PHASE 2 FRONT BUMPER, GRILLE & SPLIT ROUND FOG LAMPS
  // =========================================================================
  const bumperGroup = new THREE.Group();
  {
    // Main sculpted bumper beam cover
    const bMain = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.42, 0.24), mats.paint);
    bMain.position.set(0, 0.46, 1.71);
    bMain.castShadow = true;
    bumperGroup.add(bMain);

    // Upper gloss-black Phase 2 Renault nose strip between headlights
    const noseBar = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.14, 0.08), mats.glossBlack);
    noseBar.position.set(0, 0.69, 1.78);
    bumperGroup.add(noseBar);

    // Prominent central Chrome Renault Diamond!
    const frontBadge = createRenaultDiamond(0.145, mats.chrome);
    frontBadge.position.set(0, 0.70, 1.825);
    bumperGroup.add(frontBadge);

    // Lower wide black honeycomb radiator intake grille
    const lowerGrille = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.18, 0.06), mats.blackTrim);
    lowerGrille.position.set(0, 0.35, 1.815);
    bumperGroup.add(lowerGrille);

    // Front licence plate holder
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.10, 0.02), mats.chrome);
    plate.position.set(0, 0.47, 1.835);
    bumperGroup.add(plate);

    // Swept main headlights + signature 2012 Phase 2 ROUND auxiliary/fog lamps!
    for (const s of [-1, 1] as const) {
      // Main headlamp housing
      const mainLamp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.18), mats.headlampLens);
      mainLamp.position.set(s * 0.61, 0.72, 1.69);
      mainLamp.rotation.y = s * -0.25;
      bumperGroup.add(mainLamp);

      // Phase 2 iconic round auxiliary / fog lamp pod right below inner headlight!
      const fogBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.072, 0.05, 24), mats.glossBlack);
      fogBezel.rotation.x = Math.PI / 2;
      fogBezel.position.set(s * 0.44, 0.56, 1.82);
      bumperGroup.add(fogBezel);

      const fogLens = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.056, 24), mats.headlampLens);
      fogLens.rotation.x = Math.PI / 2;
      fogLens.position.set(s * 0.44, 0.56, 1.824);
      bumperGroup.add(fogLens);
    }
  }
  registerPart('front-bumper', bumperGroup, true);

  // =========================================================================
  // 4. PHASE 2 REAR TAILGATE & SPLIT TAIL LAMPS
  // =========================================================================
  const tailgateGroup = new THREE.Group();
  {
    const hatchLower = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.44, 0.08), mats.paint);
    hatchLower.position.set(0, 0.78, -1.71);
    hatchLower.castShadow = true;
    tailgateGroup.add(hatchLower);

    // Rear windscreen glass (steep Twingo hatch angle)
    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.50, 0.03), mats.glass);
    rearGlass.position.set(0, 1.18, -1.53);
    rearGlass.rotation.x = 0.46;
    tailgateGroup.add(rearGlass);

    // Rear wiper arm & blade
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.018, 0.022), mats.blackTrim);
    wiper.position.set(0.11, 1.00, -1.66);
    tailgateGroup.add(wiper);

    // Rear Renault diamond emblem
    const rearBadge = createRenaultDiamond(0.105, mats.chrome);
    rearBadge.position.set(0, 0.85, -1.755);
    tailgateGroup.add(rearBadge);

    // Phase 2 iconic inner split tail lamps mounted directly on the tailgate!
    for (const s of [-1, 1] as const) {
      const innerTail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.045), mats.tailLampRed);
      innerTail.position.set(s * 0.44, 0.85, -1.745);
      tailgateGroup.add(innerTail);
    }

    // Twin gas struts inside hatch opening
    for (const s of [-1, 1] as const) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.46, 10), mats.darkSteel);
      strut.position.set(s * 0.58, 1.16, -1.48);
      strut.rotation.x = 0.42;
      tailgateGroup.add(strut);
    }
  }
  registerPart('tailgate-hatch', tailgateGroup, true);

  // =========================================================================
  // 5. ENGINE BLOCK & OIL SUMP (D4F 1.2 16V)
  // =========================================================================
  const blockGroup = new THREE.Group();
  {
    // Cast iron 4-cylinder block (transverse, slightly right of center X = +0.16)
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.24), mats.castIron);
    block.position.set(0.16, 0.58, 1.15);
    block.castShadow = true;
    blockGroup.add(block);

    // Ribbed aluminum oil sump pan underneath
    const sump = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.22), mats.aluminum);
    sump.position.set(0.16, 0.41, 1.15);
    sump.castShadow = true;
    blockGroup.add(sump);

    // Signature brass/copper 8mm square Renault sump drain plug!
    const drainPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.018, 12), mats.copperBrass);
    drainPlug.position.set(0.18, 0.352, 1.09);
    blockGroup.add(drainPlug);
    const squareRecess = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.02, 0.011), mats.darkSteel);
    squareRecess.position.set(0.18, 0.35, 1.09);
    blockGroup.add(squareRecess);

    // Flywheel housing flange on gearbox side
    const flywheelRing = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.04, 24), mats.castIron);
    flywheelRing.rotation.z = Math.PI / 2;
    flywheelRing.position.set(-0.06, 0.53, 1.15);
    blockGroup.add(flywheelRing);
  }
  registerPart('engine-block', blockGroup);

  // =========================================================================
  // 6. 16-VALVE SOHC CYLINDER HEAD & COMPOSITE INTAKE PLENUM
  // =========================================================================
  const headGroup = new THREE.Group();
  {
    // Aluminum cylinder head
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.13, 0.25), mats.aluminum);
    head.position.set(0.16, 0.76, 1.15);
    head.castShadow = true;
    headGroup.add(head);

    // Black composite wrap-over intake plenum (signature visual of the D4F 16V!)
    const plenum = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.085, 0.24), mats.blackTrim);
    plenum.position.set(0.16, 0.855, 1.16);
    plenum.castShadow = true;
    headGroup.add(plenum);

    // 4 sculpted intake runner ribs across top of plenum
    for (let i = 0; i < 4; i++) {
      const rx = 0.01 + i * 0.1;
      const runner = createPipe(
        [
          [rx, 0.87, 1.24],
          [rx, 0.905, 1.16],
          [rx, 0.87, 1.04],
        ],
        0.024,
        mats.glossBlack,
        16
      );
      headGroup.add(runner);
    }

    // Yellow oil filler cap on top-left of valve cover
    const oilCap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.028, 16), mats.yellowCap);
    oilCap.position.set(0.31, 0.895, 1.22);
    headGroup.add(oilCap);
  }
  registerPart('cylinder-head', headGroup);

  // =========================================================================
  // 7. IGNITION COIL PACK, HT LEADS & M12 SPARK PLUGS
  // =========================================================================
  const ignGroup = new THREE.Group();
  {
    // Wasted-spark coil block mounted toward rear/left of cylinder head
    const coilBlock = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.065, 0.085), mats.darkSteel);
    coilBlock.position.set(0.02, 0.87, 1.01);
    ignGroup.add(coilBlock);

    // 4 HT leads curving into 4 deep recessed spark plug boots + ceramic/metal M12 plugs
    for (let i = 0; i < 4; i++) {
      const px = 0.01 + i * 0.1;
      // Spark plug boot
      const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.011, 0.11, 12), mats.redPlastic);
      boot.position.set(px, 0.83, 1.08);
      ignGroup.add(boot);

      // M12 spark plug lower hex & ceramic
      const plug = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.008, 0.065, 8), mats.chrome);
      plug.position.set(px, 0.76, 1.08);
      ignGroup.add(plug);

      // HT wire lead from coil pack to plug boot
      const lead = createPipe(
        [
          [0.02 + (i - 1.5) * 0.018, 0.89, 1.01],
          [px, 0.915, 1.035],
          [px, 0.885, 1.08],
        ],
        0.006,
        mats.redPlastic,
        14
      );
      ignGroup.add(lead);
    }
  }
  registerPart('ignition-system', ignGroup);

  // =========================================================================
  // 8. TIMING BELT, TENSIONER & WATER PUMP (Right side of D4F block)
  // =========================================================================
  const timingGroup = new THREE.Group();
  {
    const tx = 0.405;
    // Upper camshaft sprocket
    const camPulley = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.028, 24), mats.darkSteel);
    camPulley.rotation.z = Math.PI / 2;
    camPulley.position.set(tx, 0.76, 1.15);
    timingGroup.add(camPulley);

    // Lower crankshaft sprocket
    const crankPulley = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.032, 20), mats.darkSteel);
    crankPulley.rotation.z = Math.PI / 2;
    crankPulley.position.set(tx, 0.51, 1.15);
    timingGroup.add(crankPulley);

    // Mechanical tensioner roller (brass/steel)
    const tensioner = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.028, 18), mats.copperBrass);
    tensioner.rotation.z = Math.PI / 2;
    tensioner.position.set(tx, 0.64, 1.22);
    timingGroup.add(tensioner);

    // Water pump pulley & aluminum housing
    const waterPump = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.036, 18), mats.aluminum);
    waterPump.rotation.z = Math.PI / 2;
    waterPump.position.set(tx, 0.63, 1.08);
    timingGroup.add(waterPump);

    // Continuous timing belt loop
    const beltLoop = createPipe(
      [
        [tx, 0.822, 1.15],
        [tx, 0.66, 1.245],
        [tx, 0.468, 1.15],
        [tx, 0.62, 1.045],
        [tx, 0.822, 1.15],
      ],
      0.011,
      mats.beltRubber,
      40
    );
    timingGroup.add(beltLoop);

    // Semi-open upper timing cover guard on outer face
    const coverRim = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.34, 0.16), mats.blackTrim);
    coverRim.position.set(tx + 0.032, 0.64, 1.15);
    coverRim.material = new THREE.MeshStandardMaterial({
      color: '#1f2937',
      transparent: true,
      opacity: 0.45,
      roughness: 0.6,
    });
    timingGroup.add(coverRim);
  }
  registerPart('timing-belt-kit', timingGroup);

  // =========================================================================
  // 9. AIR FILTER BOX, DUCT & THROTTLE BODY
  // =========================================================================
  const airGroup = new THREE.Group();
  {
    // Airbox housing front-center-left
    const airBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.10, 0.16), mats.blackTrim);
    airBox.position.set(-0.08, 0.84, 1.35);
    airBox.castShadow = true;
    airGroup.add(airBox);

    // Cold air snorkel duct forward toward slam panel
    const snorkel = createPipe(
      [
        [-0.08, 0.84, 1.42],
        [0.06, 0.82, 1.50],
        [0.18, 0.80, 1.54],
      ],
      0.026,
      mats.rubber,
      16
    );
    airGroup.add(snorkel);

    // Throttle body aluminum housing at rear-left of plenum
    const throttle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.075, 18), mats.aluminum);
    throttle.rotation.x = Math.PI / 2;
    throttle.position.set(-0.04, 0.85, 1.20);
    airGroup.add(throttle);

    // Connecting accordion rubber duct
    const intakeElbow = createPipe(
      [
        [-0.08, 0.84, 1.28],
        [-0.05, 0.85, 1.22],
      ],
      0.03,
      mats.rubber,
      10
    );
    airGroup.add(intakeElbow);
  }
  registerPart('air-intake-filter', airGroup);

  // =========================================================================
  // 10. OIL FILTER & YELLOW DIPSTICK
  // =========================================================================
  const oilGroup = new THREE.Group();
  {
    // Spin-on oil filter canister on front face of block
    const filterCan = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.085, 20), mats.glossBlack);
    filterCan.rotation.x = Math.PI / 2.6;
    filterCan.position.set(0.26, 0.50, 1.31);
    oilGroup.add(filterCan);

    // Dipstick tube + signature yellow pull ring
    const tube = createPipe(
      [
        [0.20, 0.44, 1.26],
        [0.22, 0.65, 1.30],
        [0.22, 0.82, 1.29],
      ],
      0.006,
      mats.darkSteel,
      14
    );
    oilGroup.add(tube);

    const pullRing = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.005, 8, 16), mats.yellowCap);
    pullRing.position.set(0.22, 0.845, 1.29);
    oilGroup.add(pullRing);
  }
  registerPart('oil-filter-dipstick', oilGroup);

  // =========================================================================
  // 11. JH1 5-SPEED MANUAL GEARBOX & CLUTCH BELLHOUSING
  // =========================================================================
  const gearboxGroup = new THREE.Group();
  {
    // Bellhousing cone attached to left side of D4F block
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.145, 0.16, 22), mats.aluminum);
    bell.rotation.z = Math.PI / 2;
    bell.position.set(-0.15, 0.53, 1.15);
    bell.castShadow = true;
    gearboxGroup.add(bell);

    // Main 5-speed gear case
    const gearCase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.24), mats.aluminum);
    gearCase.position.set(-0.32, 0.52, 1.15);
    gearCase.castShadow = true;
    gearboxGroup.add(gearCase);

    // Plastic wing-nut fill/level plug on front face
    const fillPlug = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.014, 0.022), mats.yellowCap);
    fillPlug.position.set(-0.30, 0.50, 1.28);
    gearboxGroup.add(fillPlug);

    // Top shift turret + cables heading back toward cabin
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.07, 14), mats.darkSteel);
    turret.position.set(-0.28, 0.66, 1.09);
    gearboxGroup.add(turret);
  }
  registerPart('jh1-gearbox', gearboxGroup);

  // =========================================================================
  // 12. FRONT DRIVESHAFTS & CV JOINTS
  // =========================================================================
  const shaftsGroup = new THREE.Group();
  {
    // Left half-shaft (shorter, from gearbox diff X=-0.28 to FL hub X=-0.68)
    const leftShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.42, 14), mats.darkSteel);
    leftShaft.rotation.z = Math.PI / 2;
    leftShaft.position.set(-0.48, AXLE_Y + 0.04, FRONT_Z);
    shaftsGroup.add(leftShaft);

    // Right half-shaft (longer, from diff X=-0.22 across under engine to FR hub X=+0.68)
    const rightShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.90, 14), mats.darkSteel);
    rightShaft.rotation.z = Math.PI / 2;
    rightShaft.position.set(0.23, AXLE_Y + 0.04, FRONT_Z);
    shaftsGroup.add(rightShaft);

    // Ribbed rubber CV boots (inner & outer on both shafts)
    const bootPositions = [-0.62, -0.34, -0.14, 0.62];
    bootPositions.forEach((bx) => {
      const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.024, 0.095, 16), mats.rubber);
      boot.rotation.z = Math.PI / 2;
      boot.position.set(bx, AXLE_Y + 0.04, FRONT_Z);
      shaftsGroup.add(boot);
    });
  }
  registerPart('driveshafts-cv', shaftsGroup);

  // =========================================================================
  // 13. ENGINE MOUNTS & LOWER DOGBONE TORQUE ROD
  // =========================================================================
  const mountsGroup = new THREE.Group();
  {
    // Lower rear dogbone anti-torque link (classic wear item!)
    const dogArm = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.032, 0.22), mats.aluminum);
    dogArm.position.set(-0.08, 0.34, 0.94);
    mountsGroup.add(dogArm);
    for (const dz of [0.84, 1.04]) {
      const bush = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.042, 16), mats.rubber);
      bush.position.set(-0.08, 0.34, dz);
      mountsGroup.add(bush);
    }

    // Upper right hydraulic engine mount (timing belt side)
    const topRight = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.09, 18), mats.aluminum);
    topRight.position.set(0.50, 0.78, 1.15);
    mountsGroup.add(topRight);
    const topBracket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.028, 0.07), mats.darkSteel);
    topBracket.position.set(0.45, 0.82, 1.15);
    mountsGroup.add(topBracket);

    // Left gearbox mount under battery tray
    const leftMount = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.09), mats.rubber);
    leftMount.position.set(-0.46, 0.64, 1.15);
    mountsGroup.add(leftMount);
  }
  registerPart('engine-mounts', mountsGroup);

  // =========================================================================
  // 14. FRONT RADIATOR & ELECTRIC COOLING FAN
  // =========================================================================
  const radGroup = new THREE.Group();
  {
    // Finned aluminum core
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.36, 0.042), mats.radiatorCore);
    core.position.set(0.02, 0.53, 1.54);
    radGroup.add(core);

    // Plastic end tanks L/R
    for (const sx of [-0.35, 0.39]) {
      const tank = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.38, 0.062), mats.blackTrim);
      tank.position.set(sx, 0.53, 1.54);
      radGroup.add(tank);
    }

    // Cooling fan shroud & 6-blade electric fan behind core
    const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.016, 10, 28), mats.blackTrim);
    shroud.position.set(0.02, 0.53, 1.50);
    radGroup.add(shroud);
    const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.036, 16), mats.darkSteel);
    fanHub.rotation.x = Math.PI / 2;
    fanHub.position.set(0.02, 0.53, 1.495);
    radGroup.add(fanHub);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.125, 0.008), mats.blackTrim);
      blade.position.set(0.02 + Math.cos(a) * 0.088, 0.53 + Math.sin(a) * 0.088, 1.495);
      blade.rotation.z = a + 0.3;
      blade.rotation.y = 0.25;
      radGroup.add(blade);
    }

    // Upper & lower radiator hose spigots (full hoses & clamps live in coolant-heater-hoses!)
    const topSpigot = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 14), mats.blackTrim);
    topSpigot.rotation.x = Math.PI / 2;
    topSpigot.position.set(-0.30, 0.66, 1.50);
    radGroup.add(topSpigot);
    const botSpigot = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 14), mats.blackTrim);
    botSpigot.rotation.x = Math.PI / 2;
    botSpigot.position.set(0.34, 0.39, 1.50);
    radGroup.add(botSpigot);
  }
  registerPart('radiator-fan', radGroup);

  // =========================================================================
  // 15. COOLANT EXPANSION TANK (Type D Yellow-Green) & THERMOSTAT
  // =========================================================================
  const coolantGroup = new THREE.Group();
  {
    // Translucent pressurized expansion sphere/bottle on right inner wing
    const bottle = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 16), mats.plasticReservoir);
    bottle.scale.set(1.0, 0.9, 1.15);
    bottle.position.set(0.47, 0.82, 0.96);
    coolantGroup.add(bottle);

    // Visible Renault Type D fluorescent yellow-green coolant inside!
    const liquid = new THREE.Mesh(new THREE.SphereGeometry(0.072, 18, 12, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), mats.coolantYellowGreen);
    liquid.scale.set(1.0, 0.88, 1.12);
    liquid.position.set(0.47, 0.815, 0.96);
    coolantGroup.add(liquid);

    // Pressure cap on top
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.026, 16), mats.blackTrim);
    cap.position.set(0.47, 0.905, 0.96);
    coolantGroup.add(cap);

    // Thermostat housing on gearbox side of cylinder head
    const tStat = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 0.085), mats.blackTrim);
    tStat.position.set(-0.08, 0.72, 1.14);
    coolantGroup.add(tStat);

    // Return line from thermostat to expansion tank
    const returnHose = createPipe(
      [
        [0.44, 0.78, 0.96],
        [0.24, 0.74, 0.94],
        [-0.06, 0.73, 1.10],
      ],
      0.011,
      mats.rubber,
      18
    );
    coolantGroup.add(returnHose);
  }
  registerPart('coolant-expansion', coolantGroup);

  // =========================================================================
  // 16. 40 L FUEL TANK & IN-TANK FUEL PUMP MODULE
  // =========================================================================
  const fuelGroup = new THREE.Group();
  {
    // Molded black HDPE 40 L fuel tank safely ahead of rear axle under rear seat
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.20, 0.54), mats.blackTrim);
    tank.position.set(0, 0.34, -0.78);
    tank.castShadow = true;
    fuelGroup.add(tank);

    // Fuel filler neck routing up to rear right quarter panel
    const fillerPipe = createPipe(
      [
        [0.44, 0.36, -0.84],
        [0.64, 0.54, -1.04],
        [0.72, 0.78, -1.24],
      ],
      0.022,
      mats.rubber,
      16
    );
    fuelGroup.add(fillerPipe);

    // In-tank pump locking ring & top white flange (accessible under rear seat!)
    const pumpFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.026, 20), mats.chrome);
    pumpFlange.position.set(0.12, 0.45, -0.76);
    fuelGroup.add(pumpFlange);
    const lockRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.012, 8, 24), mats.darkSteel);
    lockRing.rotation.x = Math.PI / 2;
    lockRing.position.set(0.12, 0.455, -0.76);
    fuelGroup.add(lockRing);

    // Quick-connect fuel outlet stub (full supply & EVAP lines live in fuel-rail-evap!)
    const outletStub = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.032, 12), mats.fuelQuickClip);
    outletStub.position.set(0.14, 0.47, -0.75);
    fuelGroup.add(outletStub);
  }
  registerPart('fuel-tank-pump', fuelGroup);

  // =========================================================================
  // 17. FRONT 259 mm VENTILATED BRAKE DISCS & FLOATING CALIPERS
  // =========================================================================
  const frontBrakesGroup = new THREE.Group();
  {
    for (const s of [-1, 1] as const) {
      // 259 mm vented rotor (radius = 0.130 m!)
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.132, 0.024, 32), mats.brakeRotor);
      disc.rotation.z = Math.PI / 2;
      disc.position.set(s * 0.67, AXLE_Y, FRONT_Z);
      frontBrakesGroup.add(disc);

      // Center hub hat
      const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.065, 0.044, 20), mats.darkSteel);
      hat.rotation.z = Math.PI / 2;
      hat.position.set(s * 0.68, AXLE_Y, FRONT_Z);
      frontBrakesGroup.add(hat);

      // Floating brake caliper clamped on rear edge of disc
      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.125, 0.082), mats.brakeCaliper);
      caliper.position.set(s * 0.66, AXLE_Y + 0.02, FRONT_Z - 0.105);
      frontBrakesGroup.add(caliper);
    }
  }
  registerPart('front-brakes', frontBrakesGroup);

  // =========================================================================
  // 18. REAR 203 mm BRAKE DRUMS & WHEEL CYLINDERS
  // =========================================================================
  const rearDrumsGroup = new THREE.Group();
  {
    for (const s of [-1, 1] as const) {
      // 203 mm cast iron drum (radius = 0.105 m!)
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.11, 0.072, 28), mats.castIron);
      drum.rotation.z = Math.PI / 2;
      drum.position.set(s * 0.66, AXLE_Y, REAR_Z);
      rearDrumsGroup.add(drum);

      // Center bearing dust cap
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.024, 16), mats.copperBrass);
      cap.rotation.z = Math.PI / 2;
      cap.position.set(s * 0.70, AXLE_Y, REAR_Z);
      rearDrumsGroup.add(cap);

      // Backing plate behind drum
      const backPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.012, 24), mats.darkSteel);
      backPlate.rotation.z = Math.PI / 2;
      backPlate.position.set(s * 0.62, AXLE_Y, REAR_Z);
      rearDrumsGroup.add(backPlate);
    }
  }
  registerPart('rear-drums', rearDrumsGroup);

  // =========================================================================
  // 19. BRAKE SERVO, MASTER CYLINDER & ABS BLOCK
  // =========================================================================
  const absGroup = new THREE.Group();
  {
    // Vacuum servo drum mounted on left firewall
    const servo = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.075, 24), mats.glossBlack);
    servo.rotation.x = Math.PI / 2;
    servo.position.set(-0.36, 0.76, 0.78);
    absGroup.add(servo);

    // Tandem master cylinder protruding forward
    const mc = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.13, 14), mats.aluminum);
    mc.rotation.x = Math.PI / 2;
    mc.position.set(-0.36, 0.76, 0.87);
    absGroup.add(mc);

    // DOT 4 fluid reservoir on top
    const res = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, 0.095), mats.plasticReservoir);
    res.position.set(-0.36, 0.825, 0.87);
    absGroup.add(res);
    const resCap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.016, 14), mats.yellowCap);
    resCap.position.set(-0.36, 0.865, 0.88);
    absGroup.add(resCap);

    // Bosch ABS hydraulic block with brake lines
    const absBlock = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.075), mats.aluminum);
    absBlock.position.set(-0.50, 0.66, 0.86);
    absGroup.add(absBlock);
    const absEcu = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.082, 0.032), mats.blackTrim);
    absEcu.position.set(-0.50, 0.66, 0.91);
    absGroup.add(absEcu);
  }
  registerPart('brake-booster-abs', absGroup);

  // =========================================================================
  // 20. 15" 4x100 ALLOY WHEELS & TYRES (4 Corners)
  // =========================================================================
  const wheelsGroup = new THREE.Group();
  {
    const corners: [number, number, 1 | -1][] = [
      [TRACK_HALF + 0.05, FRONT_Z, 1],
      [-(TRACK_HALF + 0.05), FRONT_Z, -1],
      [TRACK_HALF + 0.04, REAR_Z, 1],
      [-(TRACK_HALF + 0.04), REAR_Z, -1],
    ];
    corners.forEach(([x, z, side]) => {
      const w = createWheelAssembly(mats, side);
      w.position.set(x, AXLE_Y, z);
      wheelsGroup.add(w);
    });
  }
  registerPart('wheels-tires', wheelsGroup);

  // =========================================================================
  // 21. FRONT MACPHERSON STRUTS, COIL SPRINGS & LOWER WISHBONES
  // =========================================================================
  const frontSuspGroup = new THREE.Group();
  {
    // Front subframe cradle
    const subframe = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.045, 0.42), mats.darkSteel);
    subframe.position.set(0, 0.25, 1.06);
    frontSuspGroup.add(subframe);

    for (const s of [-1, 1] as const) {
      // Strut shock absorber piston tube
      const damper = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.48, 14), mats.darkSteel);
      damper.position.set(s * 0.56, 0.58, FRONT_Z);
      damper.rotation.z = s * 0.14;
      frontSuspGroup.add(damper);

      // Helical coil spring around strut!
      const spring = createCoilSpring(0.058, 0.26, 6.5, 0.0085, mats.springRed);
      spring.position.set(s * 0.55, 0.62, FRONT_Z);
      spring.rotation.z = s * 0.14;
      frontSuspGroup.add(spring);

      // Upper strut top mount dome
      const topMount = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.068, 0.036, 16), mats.rubber);
      topMount.position.set(s * 0.52, 0.82, FRONT_Z);
      frontSuspGroup.add(topMount);

      // Lower A-arm wishbone from subframe to hub knuckle
      const wishbone = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.028, 0.16), mats.castIron);
      wishbone.position.set(s * 0.48, 0.26, FRONT_Z - 0.02);
      frontSuspGroup.add(wishbone);

      // Steering knuckle / upright
      const knuckle = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.16, 0.10), mats.castIron);
      knuckle.position.set(s * 0.61, AXLE_Y + 0.02, FRONT_Z);
      frontSuspGroup.add(knuckle);
    }

    // Front anti-roll bar spanning across subframe
    const arb = createPipe(
      [
        [-0.56, 0.29, 1.06],
        [-0.42, 0.24, 0.90],
        [0.42, 0.24, 0.90],
        [0.56, 0.29, 1.06],
      ],
      0.011,
      mats.darkSteel,
      20
    );
    frontSuspGroup.add(arb);
  }
  registerPart('front-struts', frontSuspGroup);

  // =========================================================================
  // 22. ELECTRIC POWER STEERING (EPS) RACK & TRACK RODS
  // =========================================================================
  const steerGroup = new THREE.Group();
  {
    // Main steering rack housing behind subframe
    const rack = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.72, 16), mats.aluminum);
    rack.rotation.z = Math.PI / 2;
    rack.position.set(0, 0.34, 0.92);
    steerGroup.add(rack);

    // Steering column shaft going up to cabin EPS motor & steering wheel
    const colShaft = createPipe(
      [
        [-0.32, 0.35, 0.92],
        [-0.34, 0.64, 0.66],
        [-0.34, 0.88, 0.34],
      ],
      0.016,
      mats.darkSteel,
      16
    );
    steerGroup.add(colShaft);

    // Column-mounted EPS electric assist motor cylinder
    const epsMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.14, 18), mats.aluminum);
    epsMotor.rotation.z = Math.PI / 2;
    epsMotor.position.set(-0.24, 0.69, 0.59);
    steerGroup.add(epsMotor);

    // Left & right rubber rack gaiters + track rod ends connecting to knuckles
    for (const s of [-1, 1] as const) {
      const gaiter = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.018, 0.14, 14), mats.rubber);
      gaiter.rotation.z = Math.PI / 2;
      gaiter.position.set(s * 0.42, 0.34, 0.92);
      steerGroup.add(gaiter);

      const tieRod = createPipe(
        [
          [s * 0.46, 0.34, 0.92],
          [s * 0.60, 0.33, 1.05],
        ],
        0.009,
        mats.chrome,
        8
      );
      steerGroup.add(tieRod);
    }
  }
  registerPart('steering-rack', steerGroup);

  // =========================================================================
  // 23. REAR H-TYPE TORSION BEAM AXLE, SPRINGS & DAMPERS
  // =========================================================================
  const rearAxleGroup = new THREE.Group();
  {
    // Main transverse twist beam
    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.068, 0.085), mats.darkSteel);
    crossBeam.position.set(0, 0.30, -1.10);
    crossBeam.castShadow = true;
    rearAxleGroup.add(crossBeam);

    for (const s of [-1, 1] as const) {
      // Trailing arm reaching from chassis pivot (-0.86) back to rear drum (-1.22)
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.075, 0.46), mats.darkSteel);
      arm.position.set(s * 0.56, 0.30, -1.04);
      rearAxleGroup.add(arm);

      // Divorced rear coil spring
      const rearSpring = createCoilSpring(0.052, 0.24, 6, 0.008, mats.springRed);
      rearSpring.position.set(s * 0.52, 0.44, -1.16);
      rearAxleGroup.add(rearSpring);

      // Angled rear shock absorber damper
      const shock = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.38, 14), mats.blackTrim);
      shock.position.set(s * 0.58, 0.48, -1.30);
      shock.rotation.x = 0.16;
      rearAxleGroup.add(shock);
    }
  }
  registerPart('rear-torsion-beam', rearAxleGroup);

  // =========================================================================
  // 24. 12V LOW-PROFILE BATTERY (L1 175mm) & ENGINE FUSE BOX (UPC)
  // =========================================================================
  const batteryGroup = new THREE.Group();
  {
    // Low-profile L1 battery (0.21 x 0.175 x 0.175 m exact scale!)
    const batBox = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.175, 0.21), mats.glossBlack);
    batBox.position.set(-0.46, 0.75, 1.18);
    batBox.castShadow = true;
    batteryGroup.add(batBox);

    // Positive (+) red terminal cover & Negative (−) black clamp
    const posCap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.055), mats.redPlastic);
    posCap.position.set(-0.40, 0.85, 1.24);
    batteryGroup.add(posCap);

    const negPost = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.025, 12), mats.chrome);
    negPost.position.set(-0.52, 0.85, 1.24);
    batteryGroup.add(negPost);

    // UPC Engine Bay Fuse & Relay Box right beside battery
    const fuseBox = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.10, 0.17), mats.blackTrim);
    fuseBox.position.set(-0.61, 0.74, 1.12);
    batteryGroup.add(fuseBox);
  }
  registerPart('battery-12v', batteryGroup);

  // =========================================================================
  // 25. ALTERNATOR, AUXILIARY POLY-V BELT & STARTER MOTOR
  // =========================================================================
  const altGroup = new THREE.Group();
  {
    // Slotted aluminum alternator housing on front-right of block
    const altBody = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.11, 18), mats.aluminum);
    altBody.rotation.z = Math.PI / 2;
    altBody.position.set(0.32, 0.62, 1.34);
    altGroup.add(altBody);

    // Alternator ribbed pulley
    const altPulley = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.024, 16), mats.darkSteel);
    altPulley.rotation.z = Math.PI / 2;
    altPulley.position.set(0.415, 0.62, 1.34);
    altGroup.add(altPulley);

    // Auxiliary Poly-V serpentine belt linking crank pulley to alternator
    const auxBelt = createPipe(
      [
        [0.425, 0.648, 1.34],
        [0.425, 0.545, 1.15],
        [0.425, 0.472, 1.15],
        [0.425, 0.592, 1.35],
        [0.425, 0.648, 1.34],
      ],
      0.008,
      mats.beltRubber,
      28
    );
    altGroup.add(auxBelt);

    // Starter motor + solenoid on rear of D4F block near flywheel
    const starter = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.16, 16), mats.darkSteel);
    starter.rotation.z = Math.PI / 2;
    starter.position.set(0.08, 0.54, 0.99);
    altGroup.add(starter);
    const solenoid = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.11, 14), mats.copperBrass);
    solenoid.rotation.z = Math.PI / 2;
    solenoid.position.set(0.08, 0.595, 0.99);
    altGroup.add(solenoid);
  }
  registerPart('alternator-starter', altGroup);

  // =========================================================================
  // 26. EXHAUST MANIFOLD, CATALYTIC CONVERTER & REAR SILENCER
  // =========================================================================
  const exhaustGroup = new THREE.Group();
  {
    // 4-into-1 front exhaust manifold runners
    for (let i = 0; i < 4; i++) {
      const mx = 0.01 + i * 0.1;
      const runner = createPipe(
        [
          [mx, 0.72, 1.28],
          [mx * 0.6 + 0.06, 0.66, 1.38],
          [0.14, 0.57, 1.39],
        ],
        0.015,
        mats.exhaustSteel,
        12
      );
      exhaustGroup.add(runner);
    }

    // Close-coupled vertical catalytic converter canister
    const cat = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.22, 18), mats.exhaustSteel);
    cat.position.set(0.14, 0.46, 1.38);
    exhaustGroup.add(cat);

    // Upstream & downstream O2 (Lambda) sensors sticking into cat
    for (const oy of [0.55, 0.36]) {
      const o2 = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.055, 10), mats.copperBrass);
      o2.rotation.x = Math.PI / 2;
      o2.position.set(0.14, oy, 1.44);
      exhaustGroup.add(o2);
    }

    // Underbody center exhaust pipe from cat down tunnel to rear silencer
    const centerPipe = createPipe(
      [
        [0.14, 0.35, 1.37],
        [0.10, 0.21, 1.10],
        [0.04, 0.21, 0.45],
        [0.02, 0.21, -0.45],
        [-0.08, 0.24, -1.05],
        [-0.22, 0.27, -1.48],
      ],
      0.022,
      mats.exhaustSteel,
      44
    );
    exhaustGroup.add(centerPipe);

    // Rear transverse silencer back-box + chrome tailpipe tip
    const muffler = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.22), mats.exhaustSteel);
    muffler.position.set(-0.26, 0.26, -1.56);
    muffler.castShadow = true;
    exhaustGroup.add(muffler);

    const tailpipe = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.22, 16), mats.chrome);
    tailpipe.rotation.x = Math.PI / 2;
    tailpipe.position.set(-0.42, 0.24, -1.74);
    exhaustGroup.add(tailpipe);

    // Braided stainless flexi-pipe sleeve under front subframe
    const flexi = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.16, 16), mats.chrome);
    flexi.rotation.x = Math.PI / 2;
    flexi.position.set(0.08, 0.21, 0.88);
    exhaustGroup.add(flexi);

    // Stamped aluminum underbody exhaust heat shields separating tunnel from fuel/brake lines!
    const tunnelShield = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 1.32), mats.heatShield);
    tunnelShield.position.set(0.03, 0.252, -0.02);
    exhaustGroup.add(tunnelShield);
    const rearShield = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.012, 0.30), mats.heatShield);
    rearShield.position.set(-0.26, 0.35, -1.55);
    exhaustGroup.add(rearShield);
  }
  registerPart('exhaust-catalyst', exhaustGroup);

  // =========================================================================
  // 27. COOLANT PIPES, HEATER MATRIX HOSES & DUAL BLEED SCREWS
  // =========================================================================
  const coolantPipesGroup = new THREE.Group();
  {
    // Upper radiator hose (thermostat housing -> top left radiator)
    coolantPipesGroup.add(
      createPipe(
        [
          [-0.08, 0.73, 1.15],
          [-0.22, 0.72, 1.34],
          [-0.30, 0.66, 1.50],
        ],
        0.019,
        mats.coolantHose,
        24
      )
    );
    // Lower radiator return hose (bottom right radiator -> water pump inlet)
    coolantPipesGroup.add(
      createPipe(
        [
          [0.34, 0.39, 1.50],
          [0.38, 0.43, 1.33],
          [0.38, 0.58, 1.13],
        ],
        0.019,
        mats.coolantHose,
        24
      )
    );
    // Expansion tank lower feed hose -> water pump circuit
    coolantPipesGroup.add(
      createPipe(
        [
          [0.47, 0.74, 0.96],
          [0.46, 0.62, 0.98],
          [0.40, 0.59, 1.07],
        ],
        0.012,
        mats.coolantHose,
        18
      )
    );
    // Small top degas / vent bleed pipe from radiator top to expansion tank
    coolantPipesGroup.add(
      createPipe(
        [
          [-0.28, 0.69, 1.52],
          [0.14, 0.73, 1.44],
          [0.45, 0.85, 1.03],
        ],
        0.007,
        mats.coolantHose,
        24
      )
    );
    // Cabin Heater Matrix FEED & RETURN hoses passing through firewall bulkhead!
    coolantPipesGroup.add(
      createPipe(
        [
          [-0.08, 0.72, 1.10],
          [-0.04, 0.72, 0.90],
          [0.04, 0.71, 0.66],
        ],
        0.014,
        mats.coolantHose,
        20
      )
    );
    coolantPipesGroup.add(
      createPipe(
        [
          [0.08, 0.66, 1.04],
          [0.09, 0.66, 0.88],
          [0.10, 0.68, 0.66],
        ],
        0.014,
        mats.coolantHose,
        20
      )
    );
    // Cabin heater core aluminum block behind firewall (visible in X-Ray!)
    const heaterCore = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 0.05), mats.radiatorCore);
    heaterCore.position.set(0.07, 0.68, 0.62);
    coolantPipesGroup.add(heaterCore);

    // Stainless spring hose clamp rings on main junctions
    const clampCoords: [number, number, number][] = [
      [-0.29, 0.665, 1.48],
      [-0.10, 0.73, 1.18],
      [0.35, 0.40, 1.47],
      [0.04, 0.71, 0.74],
      [0.10, 0.68, 0.74],
    ];
    clampCoords.forEach(([cx, cy, cz]) => {
      const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.021, 0.004, 8, 16), mats.chrome);
      clamp.position.set(cx, cy, cz);
      coolantPipesGroup.add(clamp);
    });

    // BLEED SCREW #1 (on thermostat housing — bright Type D green-yellow cap!)
    const bleed1 = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.024, 12), mats.coolantYellowGreen);
    bleed1.position.set(-0.08, 0.77, 1.14);
    coolantPipesGroup.add(bleed1);

    // BLEED SCREW #2 (bicycle-valve style inline bleed cap on firewall heater hose!)
    const bleed2 = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.028, 12), mats.coolantYellowGreen);
    bleed2.position.set(-0.02, 0.745, 0.86);
    coolantPipesGroup.add(bleed2);
  }
  registerPart('coolant-heater-hoses', coolantPipesGroup);

  // =========================================================================
  // 28. FUEL RAIL, 4 INJECTORS, UNDERBODY FUEL/EVAP LINES & CHARCOAL CANISTER
  // =========================================================================
  const fuelRailGroup = new THREE.Group();
  {
    // Returnless metallic fuel rail running horizontally across cylinder head
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.36, 16), mats.chrome);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0.16, 0.805, 1.245);
    fuelRailGroup.add(rail);

    // 4 electronic fuel injectors seated vertically under rail + blue caps
    for (let i = 0; i < 4; i++) {
      const ix = 0.01 + i * 0.1;
      const injBody = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.007, 0.055, 12), mats.bluePortCap);
      injBody.position.set(ix, 0.775, 1.245);
      fuelRailGroup.add(injBody);
    }

    // Green quick-connect coupling at right end of fuel rail
    const railQuick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.028, 12), mats.fuelQuickClip);
    railQuick.rotation.z = Math.PI / 2;
    railQuick.position.set(0.35, 0.805, 1.245);
    fuelRailGroup.add(railQuick);

    // Protected right-side underbody high-pressure fuel supply pipe (Tank -> Rail)
    fuelRailGroup.add(
      createPipe(
        [
          [0.14, 0.47, -0.75],
          [0.34, 0.31, -0.58],
          [0.36, 0.255, 0.45],
          [0.38, 0.32, 0.78],
          [0.38, 0.74, 0.96],
          [0.36, 0.805, 1.245],
        ],
        0.0085,
        mats.fuelLineNylon,
        36
      )
    );

    // EVAP Charcoal Canister tucked near rear-right wheel arch / fuel tank!
    const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.20, 18), mats.blackTrim);
    canister.position.set(0.46, 0.36, -0.82);
    fuelRailGroup.add(canister);

    // EVAP vapour purge line running parallel to fuel line -> intake purge solenoid
    fuelRailGroup.add(
      createPipe(
        [
          [0.46, 0.45, -0.82],
          [0.40, 0.255, -0.40],
          [0.40, 0.255, 0.55],
          [0.42, 0.65, 0.88],
          [0.34, 0.84, 1.06],
        ],
        0.0065,
        mats.fuelQuickClip,
        32
      )
    );
    // EVAP purge solenoid valve near intake manifold
    const purgeValve = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.05, 14), mats.darkSteel);
    purgeValve.position.set(0.34, 0.84, 1.06);
    fuelRailGroup.add(purgeValve);
  }
  registerPart('fuel-rail-evap', fuelRailGroup);

  // =========================================================================
  // 29. ABS HARD BRAKE LINES, 4 FLEXI HOSES & TWIN HANDBRAKE CABLES
  // =========================================================================
  const brakeLinesGroup = new THREE.Group();
  {
    // Master cylinder -> ABS block twin copper-nickel supply pipes
    brakeLinesGroup.add(
      createPipe(
        [
          [-0.36, 0.75, 0.89],
          [-0.44, 0.74, 0.90],
          [-0.50, 0.70, 0.87],
        ],
        0.0045,
        mats.kuniferBrakeLine,
        14
      )
    );
    brakeLinesGroup.add(
      createPipe(
        [
          [-0.36, 0.75, 0.84],
          [-0.44, 0.72, 0.85],
          [-0.50, 0.70, 0.84],
        ],
        0.0045,
        mats.kuniferBrakeLine,
        14
      )
    );

    // Front Left rigid brake line (ABS -> FL wheel arch) + flexible rubber brake hose (-> FL caliper)
    brakeLinesGroup.add(
      createPipe(
        [
          [-0.52, 0.65, 0.88],
          [-0.56, 0.52, 0.98],
          [-0.58, 0.44, 1.04],
        ],
        0.0045,
        mats.kuniferBrakeLine,
        14
      )
    );
    brakeLinesGroup.add(
      createPipe(
        [
          [-0.58, 0.44, 1.04],
          [-0.63, 0.39, 1.01],
          [-0.66, 0.34, 1.035],
        ],
        0.0075,
        mats.rubber,
        14
      )
    );

    // Front Right rigid brake line (ABS -> across firewall -> FR arch) + flexi hose (-> FR caliper)
    brakeLinesGroup.add(
      createPipe(
        [
          [-0.48, 0.65, 0.83],
          [0.0, 0.62, 0.76],
          [0.54, 0.56, 0.84],
          [0.58, 0.44, 1.04],
        ],
        0.0045,
        mats.kuniferBrakeLine,
        24
      )
    );
    brakeLinesGroup.add(
      createPipe(
        [
          [0.58, 0.44, 1.04],
          [0.63, 0.39, 1.01],
          [0.66, 0.34, 1.035],
        ],
        0.0075,
        mats.rubber,
        14
      )
    );

    // Twin Rear Rigid Brake Lines running down protected LEFT floor channel (ABS -> rear axle flexis)
    for (const [offsetX, targetSide] of [
      [-0.36, -1],
      [-0.32, 1],
    ] as const) {
      brakeLinesGroup.add(
        createPipe(
          [
            [-0.50, 0.63, 0.84],
            [-0.46, 0.27, 0.68],
            [offsetX, 0.255, -0.15],
            [offsetX, 0.26, -0.88],
            [targetSide * 0.48, 0.28, -1.04],
          ],
          0.0045,
          mats.kuniferBrakeLine,
          30
        )
      );
      // Rear flexible brake hose bridging body bracket to rear torsion-beam drum backing plate!
      brakeLinesGroup.add(
        createPipe(
          [
            [targetSide * 0.48, 0.28, -1.04],
            [targetSide * 0.56, 0.30, -1.14],
            [targetSide * 0.62, 0.31, -1.22],
          ],
          0.0075,
          mats.rubber,
          14
        )
      );
    }

    // Dual Mechanical Handbrake Cables exiting center cabin console -> rear 203 mm drums!
    const hbEqualizer = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.05), mats.darkSteel);
    hbEqualizer.position.set(0, 0.34, -0.18);
    brakeLinesGroup.add(hbEqualizer);
    for (const s of [-1, 1] as const) {
      brakeLinesGroup.add(
        createPipe(
          [
            [s * 0.03, 0.33, -0.20],
            [s * 0.16, 0.255, -0.52],
            [s * 0.34, 0.27, -0.96],
            [s * 0.52, 0.28, -1.15],
            [s * 0.62, 0.27, -1.22],
          ],
          0.0055,
          mats.exhaustSteel,
          24
        )
      );
    }
  }
  registerPart('brake-lines-handbrake', brakeLinesGroup);

  // =========================================================================
  // 30. BRAKE SERVO VACUUM HOSE (+ CHECK VALVE) & PCV BREATHER PLUMBING
  // =========================================================================
  const vacuumGroup = new THREE.Group();
  {
    // Molded Brake Servo Vacuum Hose (Intake plenum -> One-way check valve -> Brake servo drum)
    vacuumGroup.add(
      createPipe(
        [
          [0.04, 0.86, 1.06],
          [-0.14, 0.85, 0.94],
          [-0.28, 0.82, 0.84],
          [-0.34, 0.79, 0.80],
        ],
        0.011,
        mats.vacuumHose,
        20
      )
    );
    // Distinct white/black inline One-Way Vacuum Check Valve!
    const checkValve = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.044, 16), mats.chrome);
    checkValve.rotation.z = Math.PI / 2;
    checkValve.rotation.y = 0.55;
    checkValve.position.set(-0.18, 0.84, 0.91);
    vacuumGroup.add(checkValve);

    // Closed Crankcase PCV Breather Hose (Valve cover rear baffle -> Intake throttle duct)
    vacuumGroup.add(
      createPipe(
        [
          [0.22, 0.87, 1.04],
          [0.10, 0.895, 1.08],
          [-0.04, 0.875, 1.21],
        ],
        0.0095,
        mats.vacuumHose,
        18
      )
    );
    // Secondary small MAP/EVAP vacuum line
    vacuumGroup.add(
      createPipe(
        [
          [0.30, 0.86, 1.12],
          [0.34, 0.855, 1.09],
          [0.34, 0.84, 1.06],
        ],
        0.0055,
        mats.vacuumHose,
        12
      )
    );
  }
  registerPart('vacuum-pcv-lines', vacuumGroup);

  // =========================================================================
  // 31. ENGINE ECU, TDC CRANK SENSOR, MAP SENSOR, KNOCK SENSOR & MAIN LOOM
  // =========================================================================
  const sensorsGroup = new THREE.Group();
  {
    // Engine ECU (finned aluminum brain bolted behind/beside battery on left inner wing)
    const ecu = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.145, 0.135), mats.aluminum);
    ecu.position.set(-0.56, 0.74, 0.96);
    sensorsGroup.add(ecu);
    const ecuPlug = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.09, 0.045), mats.blackTrim);
    ecuPlug.position.set(-0.52, 0.74, 0.96);
    sensorsGroup.add(ecuPlug);

    // TDC CRANKSHAFT SENSOR right on top of the JH1 bellhousing flange (classic Renault hot no-start!)
    const tdcMount = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.022, 0.032), mats.sensorAccent);
    tdcMount.position.set(-0.08, 0.675, 1.15);
    sensorsGroup.add(tdcMount);
    const tdcPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.036, 12), mats.bluePortCap);
    tdcPlug.position.set(-0.08, 0.70, 1.15);
    sensorsGroup.add(tdcPlug);

    // MAP SENSOR clipped into top of intake manifold plenum
    const mapSensor = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.032, 0.036), mats.sensorAccent);
    mapSensor.position.set(0.24, 0.905, 1.16);
    sensorsGroup.add(mapSensor);

    // KNOCK SENSOR bolted to rear wall of D4F engine block
    const knockSensor = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.022, 16), mats.sensorAccent);
    knockSensor.rotation.x = Math.PI / 2;
    knockSensor.position.set(0.18, 0.60, 1.02);
    sensorsGroup.add(knockSensor);

    // Corrugated Main Engine Wiring Loom trunk (ECU -> Gearbox/TDC -> Plenum/Injectors -> Alternator)
    sensorsGroup.add(
      createPipe(
        [
          [-0.50, 0.74, 0.98],
          [-0.30, 0.73, 1.02],
          [-0.08, 0.71, 1.12],
          [0.14, 0.84, 1.06],
          [0.24, 0.89, 1.16],
        ],
        0.011,
        mats.wireLoom,
        28
      )
    );
    // Bright Red Positive (B+) Heavy Starter & Alternator Power Cable from Battery (+)
    sensorsGroup.add(
      createPipe(
        [
          [-0.40, 0.84, 1.24],
          [-0.24, 0.72, 1.26],
          [0.08, 0.60, 1.02],
          [0.28, 0.62, 1.30],
        ],
        0.008,
        mats.redPlastic,
        24
      )
    );
    // Braided Copper Negative Battery-to-Chassis & Gearbox Earth Strap
    sensorsGroup.add(
      createPipe(
        [
          [-0.52, 0.84, 1.24],
          [-0.58, 0.72, 1.26],
          [-0.42, 0.58, 1.18],
        ],
        0.007,
        mats.copperBrass,
        16
      )
    );
  }
  registerPart('engine-sensors-ecu', sensorsGroup);

  // =========================================================================
  // 32. A/C COMPRESSOR, FRONT CONDENSER & HIGH/LOW ALUMINUM PIPES (+ PORTS)
  // =========================================================================
  const acGroup = new THREE.Group();
  {
    // Thin front A/C Condenser sitting directly ahead of the coolant radiator
    const condenser = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.022), mats.acAluminumPipe);
    condenser.position.set(0.02, 0.52, 1.595);
    acGroup.add(condenser);

    // Belt-driven A/C Compressor mounted low on front-right of D4F block
    const comp = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.125, 18), mats.aluminum);
    comp.rotation.z = Math.PI / 2;
    comp.position.set(0.32, 0.44, 1.32);
    acGroup.add(comp);
    const compClutch = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.026, 18), mats.darkSteel);
    compClutch.rotation.z = Math.PI / 2;
    compClutch.position.set(0.405, 0.44, 1.32);
    acGroup.add(compClutch);

    // HIGH-PRESSURE liquid aluminum pipe (Condenser -> Right inner wing -> Firewall TXV block)
    acGroup.add(
      createPipe(
        [
          [0.33, 0.48, 1.59],
          [0.52, 0.52, 1.48],
          [0.56, 0.62, 1.18],
          [0.52, 0.66, 0.82],
          [0.26, 0.68, 0.72],
        ],
        0.0075,
        mats.acAluminumPipe,
        28
      )
    );
    // LOW-PRESSURE larger suction aluminum pipe (Firewall TXV -> Right wing -> Compressor)
    acGroup.add(
      createPipe(
        [
          [0.26, 0.63, 0.72],
          [0.54, 0.60, 0.86],
          [0.58, 0.54, 1.24],
          [0.44, 0.46, 1.34],
          [0.34, 0.46, 1.32],
        ],
        0.0115,
        mats.acAluminumPipe,
        28
      )
    );
    // Compressor discharge pipe -> Condenser inlet
    acGroup.add(
      createPipe(
        [
          [0.32, 0.44, 1.38],
          [0.36, 0.43, 1.54],
          [0.33, 0.56, 1.59],
        ],
        0.009,
        mats.acAluminumPipe,
        16
      )
    );

    // Distinct RED High-Pressure (H) & BLUE Low-Pressure (L) R134a Service Port Caps!
    const highCap = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.024, 12), mats.redPlastic);
    highCap.position.set(0.55, 0.645, 1.14);
    acGroup.add(highCap);
    const lowCap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.024, 12), mats.bluePortCap);
    lowCap.position.set(0.57, 0.575, 1.18);
    acGroup.add(lowCap);

    // Windscreen Washer Bottle + Blue Cap tucked in front-right inner wing!
    const washerTank = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.18, 0.14), mats.plasticReservoir);
    washerTank.position.set(0.56, 0.58, 1.44);
    acGroup.add(washerTank);
    const washerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.018, 14), mats.bluePortCap);
    washerCap.position.set(0.56, 0.70, 1.44);
    acGroup.add(washerCap);
  }
  registerPart('ac-compressor-pipes', acGroup);

  // =========================================================================
  // VISUAL STATE UPDATER (Solid / X-Ray / Hidden / Highlight / Isolate)
  // =========================================================================
  const ghostMatCache = new Map<string, THREE.MeshStandardMaterial>();
  const getGhostMat = (hexColor: number) => {
    const key = String(hexColor);
    let m = ghostMatCache.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial({
        color: hexColor,
        transparent: true,
        opacity: 0.11,
        depthWrite: false,
        roughness: 0.7,
      });
      ghostMatCache.set(key, m);
    }
    return m;
  };

  const highlightCache = new Map<THREE.Material, THREE.Material>();
  const getHighlightedMaterial = (orig: THREE.Material, mode: 'selected' | 'hover'): THREE.Material => {
    const key = `${orig.uuid}:${mode}`;
    // Store on a WeakMap/Map keyed by string via simple cache
    let existing = (highlightCache as unknown as Map<string, THREE.Material>).get(key);
    if (!existing) {
      const cloned = orig.clone();
      if ('emissive' in cloned) {
        const std = cloned as THREE.MeshStandardMaterial;
        std.emissive = new THREE.Color(mode === 'selected' ? '#f59e0b' : '#38bdf8');
        std.emissiveIntensity = mode === 'selected' ? 0.55 : 0.32;
      }
      (highlightCache as unknown as Map<string, THREE.Material>).set(key, cloned);
      existing = cloned;
    }
    return existing;
  };

  const updateVisualState: TwingoRig['updateVisualState'] = ({
    bodyMode,
    visibleSystems,
    selectedPartId,
    hoveredPartId,
    isolatedPartId,
  }) => {
    partMap.forEach((entry) => {
      const sysVisible = visibleSystems[entry.system] ?? true;

      // If exterior body is set to 'hidden', hide body shell/bonnet/bumper/tailgate unless specifically isolated
      const hiddenByBodyMode = entry.isBodyExterior && bodyMode === 'hidden' && isolatedPartId !== entry.partId;
      entry.group.visible = sysVisible && !hiddenByBodyMode;
      if (!entry.group.visible) return;

      const isSelected = entry.partId === selectedPartId;
      const isHovered = entry.partId === hoveredPartId && !isSelected;
      const isDimmedByIsolate = isolatedPartId !== null && isolatedPartId !== entry.partId;
      const useXray = entry.isBodyExterior && bodyMode === 'xray' && !isSelected;

      entry.xrayEdges.forEach((edge) => {
        edge.visible = useXray;
      });

      entry.meshes.forEach((mesh) => {
        const orig = entry.originalMaterials.get(mesh);
        if (!orig || Array.isArray(orig)) return;

        if (isDimmedByIsolate) {
          mesh.material = getGhostMat(0x64748b);
          mesh.castShadow = false;
        } else if (useXray) {
          mesh.material = orig === mats.glass ? mats.glassXray : mats.paintXray;
          mesh.castShadow = false;
        } else if (isSelected) {
          mesh.material = getHighlightedMaterial(orig, 'selected');
          mesh.castShadow = true;
        } else if (isHovered) {
          mesh.material = getHighlightedMaterial(orig, 'hover');
          mesh.castShadow = true;
        } else {
          mesh.material = orig;
          mesh.castShadow = true;
        }
      });
    });
  };

  return {
    root,
    parts: partMap,
    bonnetPivot,
    updateVisualState,
  };
}
