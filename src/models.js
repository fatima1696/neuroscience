import * as THREE from 'three';
import {
  toonMat,
  createXrayGlassMaterial,
  createInkHullMaterial,
  createHighlighterMaterial,
  createComicRippleMaterial,
  createCheckerFloorMaterial,
  createWorldBadge,
} from './shaders.js';

const INK_LINE = new THREE.LineBasicMaterial({ color: 0x181c24 });
const INK_HULL_STD = createInkHullMaterial(0.026, '#181C24');
const INK_HULL_THIN = createInkHullMaterial(0.015, '#181C24');

export function ink(mesh, { edges = true, threshold = 22, hull = false, thinHull = false, shadow = true } = {}) {
  mesh.castShadow = shadow;
  mesh.receiveShadow = shadow;
  if (edges && mesh.geometry) {
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, threshold), INK_LINE));
  }
  if (hull && mesh.geometry) {
    mesh.add(new THREE.Mesh(mesh.geometry, thinHull ? INK_HULL_THIN : INK_HULL_STD));
  }
  return mesh;
}

function makeRoundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function makeNewspaperPage1Texture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 700;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#EAE3D2';
  ctx.fillRect(0, 0, 512, 700);
  ctx.strokeStyle = '#181C24';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 680);

  ctx.fillStyle = '#181C24';
  ctx.font = '900 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE DAILY TALLY', 256, 62);
  ctx.fillRect(28, 78, 456, 4);

  // Photo thumbnails + text columns
  const photos = [
    [32, 105, 195, 130, '#89AFCF'],
    [250, 105, 230, 105, '#95C496'],
    [32, 310, 140, 120, '#DF9A78'],
    [192, 310, 140, 120, '#B9A4DE'],
    [352, 310, 128, 120, '#E5C365'],
    [32, 505, 210, 140, '#89AFCF'],
    [264, 505, 216, 140, '#95C496'],
  ];
  ctx.lineWidth = 4;
  for (const [x, y, w, h, col] of photos) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);
  }
  ctx.fillStyle = '#6E6A60';
  for (let y = 250; y <= 286; y += 14) ctx.fillRect(32, y, 448, 6);
  for (let y = 448; y <= 484; y += 14) ctx.fillRect(32, y, 448, 6);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeNewspaperPage2Texture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 700;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#EAE3D2';
  ctx.fillRect(0, 0, 512, 700);
  ctx.strokeStyle = '#181C24';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 680);

  ctx.fillStyle = '#181C24';
  ctx.font = 'bold 22px Arial';
  ctx.fillText('PAGE 2  •  EXPERIMENT EDITION', 32, 46);
  ctx.fillRect(28, 58, 456, 3);

  // Small top photos
  for (const [x, col] of [[32, '#89AFCF'], [186, '#DF9A78'], [340, '#95C496']]) {
    ctx.fillStyle = col;
    ctx.fillRect(x, 74, 138, 74);
    ctx.lineWidth = 3;
    ctx.strokeRect(x, 74, 138, 74);
  }

  // GIANT 2-INCH AD #1: STOP COUNTING. THERE ARE 43 PHOTOGRAPHS.
  ctx.fillStyle = '#F5F0E4';
  ctx.fillRect(28, 168, 456, 210);
  ctx.lineWidth = 7;
  ctx.strokeRect(28, 168, 456, 210);

  ctx.fillStyle = '#181C24';
  ctx.font = '900 42px "Arial Black", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('STOP COUNTING.', 256, 228);
  ctx.font = '900 36px "Arial Black", Arial, sans-serif';
  ctx.fillText('THERE ARE 43', 256, 282);
  ctx.fillText('PHOTOGRAPHS.', 256, 334);

  // GIANT AD #2 ON SAME PAGE: WIN $250!
  ctx.fillStyle = '#F5F0E4';
  ctx.fillRect(28, 420, 456, 224);
  ctx.lineWidth = 7;
  ctx.strokeRect(28, 420, 456, 224);

  ctx.fillStyle = '#181C24';
  ctx.font = '900 32px "Arial Black", Arial, sans-serif';
  ctx.fillText('STOP COUNTING!', 256, 472);
  ctx.font = '800 26px Arial, sans-serif';
  ctx.fillText('TELL THE EXPERIMENTER', 256, 514);
  ctx.fillStyle = '#C84B39';
  ctx.font = '900 54px "Arial Black", Arial, sans-serif';
  ctx.fillText('WIN $250', 256, 588);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeNotebookTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 680;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#F6F1E3';
  ctx.fillRect(0, 0, 512, 680);

  // Blue horizontal ruled lines & red margin line
  ctx.strokeStyle = '#B9CEE4';
  ctx.lineWidth = 3;
  for (let y = 90; y < 650; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  ctx.strokeStyle = '#E08A7E';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(64, 0);
  ctx.lineTo(64, 680);
  ctx.stroke();

  ctx.fillStyle = '#181C24';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('Tonight — 3 Good Things:', 82, 76);

  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('1. Warm coffee in the sun', 82, 190);
  ctx.fillText('   → I paused to enjoy it', 96, 246);
  ctx.fillText('2. Mom called → she cares', 82, 358);
  ctx.fillText('3. Quiet evening walk', 82, 470);
  ctx.fillText('   → made time to breathe', 96, 526);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeComicCrossTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.translate(128, 128);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#D94B38';
  ctx.strokeStyle = '#181C24';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.rect(-26, -94, 52, 188);
  ctx.rect(-94, -26, 188, 52);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(-22, -88, 44, 176);
  ctx.fillRect(-88, -22, 176, 44);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildSculptedBrain(scale = 1.0) {
  const brain = new THREE.Group();
  const pinkMat = toonMat(0xe5988e);

  // Multi-gyri sculpted cerebral hemispheres with smooth Freestyle hull outlines
  const lobeSpecs = [
    [-0.42, 0.15, 0.25, 0.52, 0.46, 0.72],
    [0.42, 0.15, 0.25, 0.52, 0.46, 0.72],
    [-0.45, 0.22, -0.25, 0.50, 0.48, 0.68],
    [0.45, 0.22, -0.25, 0.50, 0.48, 0.68],
    [-0.36, -0.14, 0.05, 0.42, 0.34, 0.62],
    [0.36, -0.14, 0.05, 0.42, 0.34, 0.62],
    [0.0, -0.32, -0.45, 0.46, 0.28, 0.36], // cerebellum
  ];
  for (const [x, y, z, sx, sy, sz] of lobeSpecs) {
    const sph = ink(new THREE.Mesh(new THREE.SphereGeometry(1, 22, 18), pinkMat), {
      edges: false,
      hull: true,
      thinHull: true,
    });
    sph.scale.set(sx, sy, sz);
    sph.position.set(x, y, z);
    brain.add(sph);
  }
  brain.scale.setScalar(scale);
  return brain;
}

/**
 * Builds the continuous 8-station workbench & mechanism backplate world (x = 0..49)
 */
export function buildNeuroWorld() {
  const world = new THREE.Group();

  // Continuous Reference Checkerboard Studio Floor underneath entire room (never an empty void!)
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 70),
    createCheckerFloorMaterial({ colA: '#D88348', colB: '#EFE7D6', scale: 0.7 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(24, -2.6, 0);
  floor.receiveShadow = true;
  world.add(floor);

  // Continuous Warm Oak Workbench Surface (x = -8..+58, y = 0, z = -3.2..+4.2)
  const desk = ink(new THREE.Mesh(new THREE.BoxGeometry(68, 0.36, 7.8), toonMat(0xc9935b)));
  desk.position.set(25, -0.18, 0.4);
  world.add(desk);

  // Continuous Brushed Slate-Blue Vertical Mechanism Backplate Wall behind workbench (z = -2.6)
  // Exact visual match to the vending-machine reference's slate-blue mechanism plate!
  const backWall = ink(new THREE.Mesh(new THREE.BoxGeometry(72, 18, 0.4), toonMat(0x8ea4c2)));
  backWall.position.set(25, 6.2, -2.6);
  world.add(backWall);

  // Deep Navy Architectural Frame Mouldings & Brass Rivets along the backplate every 7 units
  const rivetGeo = new THREE.CylinderGeometry(0.10, 0.10, 0.48, 16);
  rivetGeo.rotateX(Math.PI / 2);
  for (let x = -3; x <= 53; x += 7.0) {
    const pillar = ink(new THREE.Mesh(new THREE.BoxGeometry(0.32, 16, 0.52), toonMat(0x2a3648)));
    pillar.position.set(x, 6.0, -2.55);
    world.add(pillar);

    for (const ry of [0.8, 4.6]) {
      const rv = ink(new THREE.Mesh(rivetGeo, toonMat(0xeab33e)), { edges: false, hull: true, thinHull: true });
      rv.position.set(x + 0.55, ry, -2.45);
      world.add(rv);
    }
  }

  // ============================================================================
  // STATION 1 (x = 0.0): Translucent X-Ray Head & Rewiring Golden Brain Circuits
  // ============================================================================
  const st1 = new THREE.Group();
  st1.position.set(0.0, 2.1, -0.4);

  const brain1 = buildSculptedBrain(1.35);
  st1.add(brain1);

  // Translucent X-Ray Glass Cranium Dome around the brain (camera sees right through!)
  const glassDome = new THREE.Mesh(
    new THREE.SphereGeometry(1.58, 28, 24),
    createXrayGlassMaterial('#A8C4E2', 0.28)
  );
  glassDome.scale.set(0.92, 1.06, 1.08);
  st1.add(glassDome);

  // Neck/pedestal collar mounting the X-ray head to the workbench
  const pedestal = ink(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.78, 1.15, 24), toonMat(0x2a3648)), {
    edges: false,
    hull: true,
  });
  pedestal.position.y = -1.55;
  st1.add(pedestal);

  // 5 Rewiring Golden Neural Pathways across cortex (animate scale/color as brain rewires!)
  const rewirePaths = [];
  const pathSpecs = [
    [[-0.65, 0.2, 0.88], [-0.15, 0.65, 0.92], [0.55, 0.45, 0.85]],
    [[-0.55, -0.15, 0.92], [0.0, 0.15, 1.05], [0.62, 0.05, 0.88]],
    [[-0.35, 0.68, 0.65], [0.22, 0.82, 0.68], [0.68, 0.35, 0.62]],
    [[0.45, -0.25, 0.85], [0.05, 0.35, 0.98], [-0.45, 0.52, 0.82]],
  ];
  pathSpecs.forEach((pts) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const mat = toonMat(0x4b5c73);
    const tube = ink(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.055, 10, false), mat), {
      edges: false,
      hull: true,
      thinHull: true,
      shadow: false,
    });
    st1.add(tube);
    const spark = ink(new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), toonMat(0xf5c242)), {
      edges: false,
      hull: true,
      thinHull: true,
      shadow: false,
    });
    st1.add(spark);
    rewirePaths.push({ tube, mat, curve, spark });
  });

  const st1RippleMat = createComicRippleMaterial('#F5C242');
  const st1Ripple = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), st1RippleMat);
  st1Ripple.position.set(0, 0.2, -0.5);
  st1.add(st1Ripple);

  const badgeRewire = createWorldBadge({ primary: 'rewires itself ✓', sub: 'neuroplasticity', fill: '#F2B830', scale: 1.0 });
  badgeRewire.position.set(0, 1.55, 0.5);
  st1.add(badgeRewire);

  world.add(st1);

  // ============================================================================
  // STATION 2 (x = 7.2): 86 Billion Neurons, Synapse Bridge & Myelin Sheath Rings
  // ============================================================================
  const st2 = new THREE.Group();
  st2.position.set(7.2, 2.35, -1.2);

  // Left & Right Star-Shaped Sculpted Neurons mounted on backplate
  const neuronLeft = new THREE.Group();
  neuronLeft.position.set(-1.75, 0.55, 0.2);
  const somaL = ink(new THREE.Mesh(new THREE.SphereGeometry(0.46, 22, 18), toonMat(0xe5b34b)), {
    edges: false,
    hull: true,
  });
  neuronLeft.add(somaL);
  const nucL = ink(new THREE.Mesh(new THREE.SphereGeometry(0.20, 16, 14), toonMat(0xc84b39)), {
    edges: false,
    hull: true,
    thinHull: true,
  });
  nucL.position.z = 0.36;
  neuronLeft.add(nucL);
  st2.add(neuronLeft);

  const neuronRight = new THREE.Group();
  neuronRight.position.set(1.75, -0.35, 0.2);
  const somaR = ink(new THREE.Mesh(new THREE.SphereGeometry(0.46, 22, 18), toonMat(0xe5b34b)), {
    edges: false,
    hull: true,
  });
  neuronRight.add(somaR);
  const nucR = ink(new THREE.Mesh(new THREE.SphereGeometry(0.20, 16, 14), toonMat(0xc84b39)), {
    edges: false,
    hull: true,
    thinHull: true,
  });
  nucR.position.z = 0.36;
  neuronRight.add(nucR);
  st2.add(neuronRight);

  // Decorative background neural cluster nodes (representing 86 billion network)
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const r = 1.9 + (i % 2) * 0.55;
    const bgNode = ink(new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), toonMat(0x5c7391)), {
      edges: false,
      hull: true,
      thinHull: true,
    });
    bgNode.position.set(Math.cos(ang) * r, Math.sin(ang) * r * 0.72, -0.55);
    st2.add(bgNode);
  }

  // Main Axon Curve from Left Neuron -> Synapse Gap (-0.15) & Right Dendrite (+0.15 -> Right Neuron)
  const axonCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.75, 0.55, 0.2),
    new THREE.Vector3(-0.95, 0.32, 0.25),
    new THREE.Vector3(-0.18, 0.12, 0.25),
  ]);
  const axonCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.18, 0.08, 0.25),
    new THREE.Vector3(0.95, -0.14, 0.25),
    new THREE.Vector3(1.75, -0.35, 0.2),
  ]);
  st2.add(ink(new THREE.Mesh(new THREE.TubeGeometry(axonCurveL, 20, 0.08, 12, false), toonMat(0xd99b38)), { edges: false, hull: true, thinHull: true }));
  st2.add(ink(new THREE.Mesh(new THREE.TubeGeometry(axonCurveR, 20, 0.08, 12, false), toonMat(0xd99b38)), { edges: false, hull: true, thinHull: true }));

  // Growing Golden Synapse Bridge across the gap (-0.20 -> +0.20) ("wire together"!)
  const synBridge = ink(
    new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.44, 16), toonMat(0xf5c842)),
    { edges: false, hull: true, thinHull: true }
  );
  synBridge.rotation.z = Math.PI / 2 - 0.22;
  synBridge.position.set(0, 0.10, 0.25);
  synBridge.scale.set(1, 0.01, 1);
  st2.add(synBridge);

  // Neon-Yellow Reference Highlighter Box over the Synapse Gap!
  const synHiMat = createHighlighterMaterial('#E6F968');
  const synHiBox = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.85), synHiMat);
  synHiBox.position.set(0, 0.10, 0.38);
  st2.add(synHiBox);

  const synRippleMat = createComicRippleMaterial('#B89EF2');
  const synRipple = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), synRippleMat);
  synRipple.position.set(0, 0.10, 0.12);
  st2.add(synRipple);

  // Action-potential signal spheres racing along the axon
  const apPulseA = ink(new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), toonMat(0xfff078)), {
    edges: false,
    hull: true,
    thinHull: true,
    shadow: false,
  });
  const apPulseB = ink(new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), toonMat(0xfff078)), {
    edges: false,
    hull: true,
    thinHull: true,
    shadow: false,
  });
  st2.add(apPulseA, apPulseB);

  // 4 Thick Cel-Shaded Myelin Sheath Sleeves snapping onto the axon ("stronger, faster, easier"!)
  const myelinSleeves = [];
  const fullPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.35, 0.44, 0.24),
    new THREE.Vector3(-0.55, 0.22, 0.25),
    new THREE.Vector3(0.55, -0.04, 0.25),
    new THREE.Vector3(1.30, -0.24, 0.23),
  ]);
  for (let i = 0; i < 4; i++) {
    const u = (i + 0.5) / 4;
    const pt = fullPath.getPoint(u);
    const sleeve = ink(
      new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.28, 10, 18), toonMat(0x76c178)),
      { edges: false, hull: true, thinHull: true }
    );
    sleeve.rotation.z = Math.PI / 2 - 0.24;
    sleeve.position.copy(pt);
    sleeve.scale.setScalar(0.001);
    st2.add(sleeve);
    myelinSleeves.push(sleeve);
  }

  const badge86B = createWorldBadge({ primary: '86 billion', sub: 'neurons', fill: '#F2B830', scale: 1.15 });
  badge86B.position.set(0, 1.75, 0.4);
  st2.add(badge86B);

  const badgeSynapse = createWorldBadge({ primary: 'wire together ✓', sub: 'synapse locks', fill: '#76C178', scale: 1.05 });
  badgeSynapse.position.set(0.15, -1.15, 0.45);
  st2.add(badgeSynapse);

  const badgeMyelin = createWorldBadge({ primary: 'stronger • faster', sub: 'myelin insulation', fill: '#F2B830', scale: 1.08 });
  badgeMyelin.position.set(0.0, 1.55, 0.45);
  st2.add(badgeMyelin);

  world.add(st2);

  // ============================================================================
  // STATION 3 (x = 14.2): Tactile 3D Tall-Grass Meadow Planter ("Path through grass")
  // ============================================================================
  const st3 = new THREE.Group();
  st3.position.set(14.2, 0.0, 0.3);

  const planterRim = ink(new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.35, 4.4), toonMat(0x5b422d)));
  planterRim.position.y = 0.18;
  st3.add(planterRim);

  const soil = ink(new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.38, 4.1), toonMat(0xd9be8c)));
  soil.position.y = 0.20;
  st3.add(soil);

  // Sweeping Neon-Yellow Highlighter Strip down the cleared central footpath!
  const pathHiMat = createHighlighterMaterial('#E6F968');
  const pathHi = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.95), pathHiMat);
  pathHi.rotation.x = -Math.PI / 2;
  pathHi.rotation.z = -Math.PI / 2;
  pathHi.position.set(0, 0.41, 0);
  st3.add(pathHi);

  // 168 Instanced Cel-Shaded Grass Blades (central blades bend & part outward as path is walked!)
  const bladeGeo = new THREE.ConeGeometry(0.085, 1.05, 6);
  bladeGeo.translate(0, 0.52, 0);
  const grassMesh = new THREE.InstancedMesh(bladeGeo, toonMat(0x63b86b), 168);
  const grassInk = new THREE.InstancedMesh(bladeGeo, INK_HULL_THIN, 168);
  const grassData = [];
  let gi = 0;
  for (let gx = -6; gx <= 6; gx++) {
    for (let gz = -6; gz <= 6; gz++) {
      if (gi >= 168) break;
      const x = gx * 0.31 + Math.sin(gi * 3.7) * 0.08;
      const z = gz * 0.30 + Math.cos(gi * 5.1) * 0.08;
      grassData.push({ x, z, inPath: Math.abs(x) < 0.72, side: x >= 0 ? 1 : -1, phase: gi * 0.4 });
      gi++;
    }
  }
  st3.add(grassMesh, grassInk);

  const walkerPuck = ink(new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 16), toonMat(0xf5c242)), {
    edges: false,
    hull: true,
  });
  walkerPuck.position.set(0, 0.65, 1.8);
  st3.add(walkerPuck);

  const badgePath = createWorldBadge({ primary: 'clearer path ✓', sub: 'every repetition', fill: '#76C178', scale: 1.05 });
  badgePath.position.set(0, 2.35, -0.5);
  st3.add(badgePath);

  world.add(st3);

  // ============================================================================
  // STATION 4 (x = 20.8): Threat vs Good Attention Filter Scanner Board
  // ============================================================================
  const st4 = new THREE.Group();
  st4.position.set(20.8, 2.35, -1.6);

  const board4 = ink(new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.4, 0.22), toonMat(0x2a3648)));
  st4.add(board4);

  const threatItems = [];
  const goodItems = [];
  const itemCoords = [
    [-1.55, 0.95, true], [-0.35, 1.05, false], [1.15, 0.90, true],
    [-1.35, 0.05, false], [0.15, 0.10, true], [1.45, -0.05, false],
    [-1.45, -0.90, true], [-0.15, -0.85, false], [1.25, -0.95, true],
  ];
  itemCoords.forEach(([ix, iy, isThreat]) => {
    const g = new THREE.Group();
    g.position.set(ix, iy, 0.18);
    if (isThreat) {
      const tri = ink(new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.46, 3), toonMat(0xd94b38)), {
        edges: true,
        threshold: 15,
      });
      tri.rotation.x = Math.PI / 2;
      g.add(tri);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.32, 0.40, 24),
        new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide })
      );
      ring.position.z = 0.06;
      g.add(ring);
      threatItems.push({ group: g, ring });
    } else {
      const star = ink(new THREE.Mesh(new THREE.OctahedronGeometry(0.25, 0), toonMat(0x76c178)), {
        edges: true,
        threshold: 10,
      });
      g.add(star);
      const hi = new THREE.Mesh(
        new THREE.PlaneGeometry(0.68, 0.68),
        new THREE.MeshBasicMaterial({ color: 0xe6f968, transparent: true, opacity: 0.45 })
      );
      hi.position.z = -0.03;
      g.add(hi);
      goodItems.push({ group: g, hi });
    }
    st4.add(g);
  });

  // Sliding Translucent Magnifier Scanner Ring
  const scannerLens = new THREE.Group();
  const lensRim = ink(new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 14, 32), toonMat(0xeab33e)), {
    edges: false,
    hull: true,
    thinHull: true,
  });
  scannerLens.add(lensRim);
  const lensGlass = new THREE.Mesh(new THREE.CircleGeometry(0.72, 28), createXrayGlassMaterial('#CBE4F9', 0.30));
  scannerLens.add(lensGlass);
  scannerLens.position.set(0, 0, 0.38);
  st4.add(scannerLens);

  const badgeThreats = createWorldBadge({ primary: 'spot threats ⚠', sub: 'trained on danger', fill: '#E05246', scale: 1.05 });
  badgeThreats.position.set(0, 2.15, 0.35);
  st4.add(badgeThreats);

  const badgeGood = createWorldBadge({ primary: 'spot the good ✓', sub: 'trained on good', fill: '#76C178', scale: 1.05 });
  badgeGood.position.set(0, 2.15, 0.35);
  st4.add(badgeGood);

  world.add(st4);

  // ============================================================================
  // STATION 5 (x = 28.4): Open 2-Page "THE DAILY TALLY" Newspaper + Stopwatch + $250
  // ============================================================================
  const st5 = new THREE.Group();
  st5.position.set(28.4, 0.05, 0.55);

  // Tilted reading stand on desk so tight 32-deg moving camera sees crisp full typography & parallax!
  const stand = new THREE.Group();
  stand.rotation.x = -0.62;
  stand.position.set(0, 1.35, -0.2);

  const page1 = ink(
    new THREE.Mesh(new THREE.BoxGeometry(2.35, 3.25, 0.06), [
      toonMat(0xd9d2c2), toonMat(0xd9d2c2), toonMat(0xd9d2c2), toonMat(0xd9d2c2),
      new THREE.MeshBasicMaterial({ map: makeNewspaperPage1Texture() }),
      toonMat(0xd9d2c2),
    ])
  );
  page1.position.x = -1.20;
  stand.add(page1);

  const page2 = ink(
    new THREE.Mesh(new THREE.BoxGeometry(2.35, 3.25, 0.06), [
      toonMat(0xd9d2c2), toonMat(0xd9d2c2), toonMat(0xd9d2c2), toonMat(0xd9d2c2),
      new THREE.MeshBasicMaterial({ map: makeNewspaperPage2Texture() }),
      toonMat(0xd9d2c2),
    ])
  );
  page2.position.x = 1.20;
  stand.add(page2);

  // Neon-Yellow Highlighter Sweep over "STOP COUNTING. THERE ARE 43 PHOTOGRAPHS."
  const newsHi43Mat = createHighlighterMaterial('#E6F968');
  const newsHi43 = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 0.96), newsHi43Mat);
  newsHi43.position.set(1.20, 0.34, 0.05);
  stand.add(newsHi43);

  // Neon-Coral Highlighter + Red Comic X over "WIN $250" box on lower Page 2!
  const newsHi250Mat = createHighlighterMaterial('#FCA5A5');
  const newsHi250 = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 0.98), newsHi250Mat);
  newsHi250.position.set(1.20, -0.82, 0.05);
  stand.add(newsHi250);

  const missCross = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 1.15),
    new THREE.MeshBasicMaterial({ map: makeComicCrossTexture(), transparent: true })
  );
  missCross.position.set(1.20, -0.82, 0.09);
  missCross.visible = false;
  stand.add(missCross);

  // Moving Red Photo-Counting Reticle hopping across Page 1 thumbnails
  const countReticle = ink(
    new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 10, 24), toonMat(0xd94b38)),
    { edges: false, hull: true, thinHull: true, shadow: false }
  );
  countReticle.position.set(-1.5, 0.8, 0.07);
  stand.add(countReticle);

  st5.add(stand);

  // 3D Mechanical Brass Stopwatch mounted beside the newspaper
  const watch = new THREE.Group();
  watch.position.set(2.95, 2.35, -0.9);
  const wCase = ink(new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.18, 28), toonMat(0xeab33e)), {
    edges: false,
    hull: true,
  });
  wCase.rotation.x = Math.PI / 2;
  watch.add(wCase);
  const wFace = new THREE.Mesh(new THREE.CircleGeometry(0.56, 28), toonMat(0xf7f3ea));
  wFace.position.z = 0.10;
  watch.add(wFace);
  const wHandPivot = new THREE.Group();
  wHandPivot.position.z = 0.12;
  const wHand = ink(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.03), toonMat(0xd94b38)), { shadow: false });
  wHand.position.y = 0.18;
  wHandPivot.add(wHand);
  watch.add(wHandPivot);
  st5.add(watch);

  const badge2in = createWorldBadge({ primary: '2 inches high', sub: '50.8 mm letters', fill: '#F2B830', scale: 0.95 });
  badge2in.position.set(1.15, 2.75, 0.25);
  st5.add(badge2in);

  const badgeLucky = createWorldBadge({ primary: 'lucky  ✓', sub: 'spotted in seconds', fill: '#76C178', scale: 1.0 });
  badgeLucky.position.set(2.05, 2.85, 0.2);
  st5.add(badgeLucky);

  const badge250 = createWorldBadge({ primary: 'missed $250 ✕', sub: '2:00 min counting', fill: '#E05246', scale: 1.02 });
  badge250.position.set(1.2, 2.55, 0.25);
  st5.add(badge250);

  world.add(st5);

  // ============================================================================
  // STATION 6 (x = 36.2): Thank-You Letters (3 Months) & 7-Day -> 6-Month Graph
  // ============================================================================
  const st6 = new THREE.Group();
  st6.position.set(36.2, 0.0, 0.0);

  // Left sub-station: Stacked Thank-You Envelopes + Gratitude-Lit Brain Model
  const lettersGrp = new THREE.Group();
  lettersGrp.position.set(-1.55, 0.35, 0.4);
  for (let i = 0; i < 3; i++) {
    const env = ink(new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 0.98), toonMat(0xf5efe0)));
    env.position.set(i * 0.12, i * 0.11, i * 0.16);
    env.rotation.y = (i - 1) * 0.14;
    const seal = ink(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.10, 16), toonMat(0xc84b39)), {
      edges: false,
      hull: true,
      thinHull: true,
    });
    seal.position.y = 0.03;
    env.add(seal);
    lettersGrp.add(env);
  }
  st6.add(lettersGrp);

  const gratBrain = buildSculptedBrain(0.85);
  gratBrain.position.set(-1.55, 2.25, -0.8);
  st6.add(gratBrain);
  const gratGlow = ink(new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 16), toonMat(0xf5c242)), {
    edges: false,
    hull: true,
    thinHull: true,
  });
  gratGlow.position.set(-1.25, 2.38, -0.32);
  st6.add(gratGlow);

  const badge3Mo = createWorldBadge({ primary: '+3 months ✓', sub: 'gratitude tuned', fill: '#F2B830', scale: 0.98 });
  badge3Mo.position.set(-1.5, 3.45, -0.4);
  st6.add(badge3Mo);

  // Right sub-station: 7 Nightly Flip-Tiles + Rising Golden 6-Month Happiness Curve!
  const chartGrp = new THREE.Group();
  chartGrp.position.set(1.55, 2.15, -1.35);
  const chartPlate = ink(new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.6, 0.18), toonMat(0x2a3648)));
  chartGrp.add(chartPlate);

  const dayTiles = [];
  const chartNodes = [];
  const nodeHeights = [-0.65, -0.35, -0.05, 0.25, 0.55, 0.72, 0.85];
  for (let i = 0; i < 7; i++) {
    const tx = -1.26 + i * 0.42;
    const tile = ink(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.08), toonMat(0xf5efe0)));
    tile.position.set(tx, -0.95, 0.14);
    chartGrp.add(tile);
    dayTiles.push(tile);

    const barH = nodeHeights[i] + 0.85;
    const bar = ink(new THREE.Mesh(new THREE.BoxGeometry(0.22, barH, 0.12), toonMat(0x76c178)));
    bar.position.set(tx, -0.60 + barH / 2, 0.14);
    bar.scale.y = 0.01;
    chartGrp.add(bar);
    chartNodes.push({ bar, barH });
  }

  const badge6Mo = createWorldBadge({ primary: '6 months later ✓', sub: 'still happier', fill: '#76C178', scale: 1.05 });
  badge6Mo.position.set(1.55, 3.8, -0.9);
  st6.add(badge6Mo);

  st6.add(chartGrp);
  world.add(st6);

  // ============================================================================
  // STATION 7 (x = 42.6): Dendrite Spine Macro Mechanism (1 Thought Fades vs Daily Reps Lock)
  // ============================================================================
  const st7 = new THREE.Group();
  st7.position.set(42.6, 2.35, -1.2);

  const dendriteShaft = ink(
    new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.6, 20), toonMat(0xd99b38)),
    { edges: false, hull: true }
  );
  st7.add(dendriteShaft);

  const partnerAxon = ink(
    new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.6, 20), toonMat(0x6c88ab)),
    { edges: false, hull: true }
  );
  partnerAxon.position.x = 1.25;
  st7.add(partnerAxon);

  // Growing Dendritic Spine Arm bridging from x=0.18 -> x=1.10!
  const spinePivot = new THREE.Group();
  spinePivot.position.set(0.18, 0.15, 0);
  const spineArm = ink(
    new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.76, 10, 18), toonMat(0xf5c842)),
    { edges: false, hull: true, thinHull: true }
  );
  spineArm.rotation.z = -Math.PI / 2;
  spineArm.position.x = 0.45;
  spinePivot.add(spineArm);
  spinePivot.scale.set(0.01, 1, 1);
  st7.add(spinePivot);

  const repPulse = ink(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 12, 24), toonMat(0xfff078)), {
    edges: false,
    hull: true,
    thinHull: true,
    shadow: false,
  });
  repPulse.rotation.x = Math.PI / 2;
  st7.add(repPulse);

  const spineHiMat = createHighlighterMaterial('#E6F968');
  const spineHi = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.78), spineHiMat);
  spineHi.position.set(0.65, 0.15, 0.28);
  st7.add(spineHi);

  const badge1Thought = createWorldBadge({ primary: '1 thought ✕', sub: 'fades out', fill: '#E05246', scale: 1.0 });
  badge1Thought.position.set(0.6, 1.35, 0.35);
  st7.add(badge1Thought);

  const badgeDailyReps = createWorldBadge({ primary: 'daily small reps ✓', sub: 'permanent synapse', fill: '#76C178', scale: 1.05 });
  badgeDailyReps.position.set(0.6, 1.35, 0.35);
  st7.add(badgeDailyReps);

  world.add(st7);

  // ============================================================================
  // STATION 8 (x = 48.6): Tonight's Lined Notebook, Writing Pen/Hand & Share Smartphone
  // ============================================================================
  const st8 = new THREE.Group();
  st8.position.set(48.6, 0.05, 0.65);

  const padGroup = new THREE.Group();
  padGroup.rotation.x = -0.58;
  padGroup.position.set(-0.55, 1.25, -0.15);

  const notebook = ink(
    new THREE.Mesh(new THREE.BoxGeometry(2.35, 3.10, 0.10), [
      toonMat(0x2a3648), toonMat(0x2a3648), toonMat(0x2a3648), toonMat(0x2a3648),
      new THREE.MeshBasicMaterial({ map: makeNotebookTexture() }),
      toonMat(0x2a3648),
    ])
  );
  padGroup.add(notebook);

  // Neon-Yellow Highlighter Wipe across Line 2 ("2. Mom called -> she cares")!
  const noteHiMat = createHighlighterMaterial('#E6F968');
  const noteHi = new THREE.Mesh(new THREE.PlaneGeometry(1.88, 0.32), noteHiMat);
  noteHi.position.set(0.12, -0.08, 0.07);
  padGroup.add(noteHi);

  // Smooth Cel-Shaded Fountain Pen + Hand actively writing across the page!
  const penRig = new THREE.Group();
  const penBody = ink(
    new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 1.35, 16), toonMat(0x2a3648)),
    { edges: false, hull: true, thinHull: true }
  );
  penBody.position.set(0.32, 0.45, 0.45);
  penBody.rotation.set(0.65, 0, -0.48);
  penRig.add(penBody);

  const penNib = ink(new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.18, 14), toonMat(0xeab33e)), {
    edges: false,
    hull: true,
    thinHull: true,
  });
  penNib.rotation.set(-2.45, 0, 0.48);
  penNib.position.set(0.03, 0.04, 0.08);
  penRig.add(penNib);

  const writerHand = ink(
    new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.48, 10, 18), toonMat(0xebb996)),
    { edges: false, hull: true, thinHull: true }
  );
  writerHand.position.set(0.55, 0.35, 0.42);
  writerHand.rotation.set(0.3, 0, -0.6);
  penRig.add(writerHand);

  padGroup.add(penRig);
  st8.add(padGroup);

  // Sleek Cel-Shaded Share Smartphone sliding beside the notebook (76.0s-79.8s)
  const sharePhone = new THREE.Group();
  const spGeo = new THREE.ExtrudeGeometry(makeRoundedRect(1.15, 2.05, 0.14), { depth: 0.10, bevelEnabled: false });
  spGeo.translate(0, 0, -0.05);
  sharePhone.add(ink(new THREE.Mesh(spGeo, toonMat(0x252d3a))));
  const spScreen = ink(new THREE.Mesh(new THREE.PlaneGeometry(1.00, 1.82), toonMat(0x76c178)));
  spScreen.position.z = 0.058;
  sharePhone.add(spScreen);

  const spRippleMat = createComicRippleMaterial('#F2B830');
  const spRipple = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), spRippleMat);
  spRipple.position.z = -0.08;
  sharePhone.add(spRipple);

  sharePhone.rotation.x = -0.52;
  sharePhone.position.set(1.35, 1.15, 0.25);
  st8.add(sharePhone);

  const badge3Things = createWorldBadge({ primary: '3 good things ✓', sub: 'tonight + why', fill: '#F2B830', scale: 1.0 });
  badge3Things.position.set(-0.35, 2.55, 0.0);
  st8.add(badge3Things);

  const badgeShare = createWorldBadge({ primary: 'send to 1 friend', sub: 'train your brain', fill: '#76C178', scale: 1.0 });
  badgeShare.position.set(0.85, 2.45, 0.2);
  st8.add(badgeShare);

  world.add(st8);

  world.userData = {
    rewirePaths,
    st1RippleMat,
    synBridge,
    synHiMat,
    synRippleMat,
    axonCurveL,
    axonCurveR,
    fullPath,
    apPulseA,
    apPulseB,
    myelinSleeves,
    pathHiMat,
    grassMesh,
    grassInk,
    grassData,
    walkerPuck,
    threatItems,
    goodItems,
    scannerLens,
    newsHi43Mat,
    newsHi250Mat,
    missCross,
    countReticle,
    wHandPivot,
    lettersGrp,
    gratGlow,
    dayTiles,
    chartNodes,
    spinePivot,
    repPulse,
    spineHiMat,
    noteHiMat,
    penRig,
    sharePhone,
    spRippleMat,
    badges: {
      badgeRewire,
      badge86B,
      badgeSynapse,
      badgeMyelin,
      badgePath,
      badgeThreats,
      badgeGood,
      badge2in,
      badgeLucky,
      badge250,
      badge3Mo,
      badge6Mo,
      badge1Thought,
      badgeDailyReps,
      badge3Things,
      badgeShare,
    },
  };

  return world;
}
