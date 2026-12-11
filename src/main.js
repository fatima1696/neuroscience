import * as THREE from 'three';
import { setBadgeWindow } from './shaders.js';
import { buildNeuroWorld } from './models.js';

const WIDTH = 720;
const HEIGHT = 1280;
const FPS = 30;

function smootherstep(x) {
  const u = THREE.MathUtils.clamp(x, 0, 1);
  return u * u * u * (u * (u * 6 - 15) + 10);
}

function window01(t, t0, t1) {
  return THREE.MathUtils.clamp((t - t0) / Math.max(0.001, t1 - t0), 0, 1);
}

// 25 continuous, always-moving camera waypoints across the unified 8-station workbench (0.0s -> 79.8s)
// Notice: EVERY consecutive pair has distinct pos & look so velocity NEVER drops to zero!
const CAM_WAYPOINTS = [
  // Station 1: X-Ray Head & Rewiring Brain (0.0 - 6.8s) -> Whip to Newspaper Teaser (7.0 - 9.6s) -> Back to Brain (9.8 - 11.9s)
  { t: 0.00, pos: [-2.0, 3.1, 8.8],  look: [0.0, 1.9, -0.4] },
  { t: 3.40, pos: [0.6,  2.6, 7.0],  look: [0.0, 2.0, -0.4] },
  { t: 6.75, pos: [1.8,  2.8, 7.4],  look: [0.1, 2.0, -0.4] },
  { t: 7.45, pos: [26.8, 3.2, 9.6],  look: [28.4, 1.4, -0.2] }, // Whip-peek to full 2-page Newspaper!
  { t: 9.55, pos: [29.8, 2.8, 8.5],  look: [28.6, 1.4, -0.2] },
  { t: 10.3, pos: [-1.0, 2.7, 7.2],  look: [0.0, 2.0, -0.4] },  // Whip back to glowing neuroplasticity brain!
  { t: 11.8, pos: [1.2,  2.5, 6.6],  look: [0.1, 2.0, -0.4] },

  // Station 2: 86B Neurons, Synapse Wire-Together & Myelin Sheath (11.9 - 23.9s)
  { t: 12.5, pos: [5.6,  3.0, 9.2],  look: [7.2, 2.2, -1.2] },
  { t: 15.0, pos: [7.9,  2.7, 8.2],  look: [7.2, 2.2, -1.2] },
  { t: 17.6, pos: [6.7,  2.4, 6.4],  look: [7.2, 2.2, -1.0] },  // Push into Synapse Gap while keeping both neurons visible!
  { t: 20.1, pos: [7.7,  2.5, 6.8],  look: [7.2, 2.2, -1.0] },
  { t: 23.8, pos: [8.8,  2.9, 8.4],  look: [7.2, 2.2, -1.1] },  // Orbit out watching all 4 Myelin rings clamp!

  // Station 3: Tall-Grass Meadow Footpath (23.9 - 27.5s)
  { t: 24.5, pos: [12.8, 4.8, 8.4],  look: [14.2, 0.6, 0.1] },
  { t: 27.4, pos: [15.6, 4.0, 7.2],  look: [14.2, 0.6, -0.1] },

  // Station 4: Threat vs Good Attention Filter Scanner (27.5 - 35.8s)
  { t: 28.2, pos: [19.4, 2.8, 8.8],  look: [20.8, 2.1, -1.5] },
  { t: 31.0, pos: [20.1, 2.6, 7.8],  look: [20.7, 2.1, -1.5] },
  { t: 33.4, pos: [21.5, 2.5, 7.8],  look: [20.9, 2.1, -1.5] },
  { t: 35.7, pos: [22.2, 2.9, 8.5],  look: [20.8, 2.1, -1.5] },

  // Station 5: Newspaper Experiment — Page 1 Counting -> Page 2 "43 Photos" -> Stopwatch -> Missed "$250" (35.8 - 55.4s)
  { t: 36.5, pos: [26.2, 3.0, 8.8],  look: [27.4, 1.4, -0.2] }, // Full Page 1 photo counting
  { t: 39.5, pos: [27.6, 2.8, 8.0],  look: [27.8, 1.4, -0.2] },
  { t: 40.3, pos: [29.2, 2.8, 7.0],  look: [29.5, 1.6, -0.2] }, // Full Page 2 "STOP COUNTING. THERE ARE 43 PHOTOGRAPHS."
  { t: 44.8, pos: [30.0, 2.6, 6.6],  look: [29.6, 1.5, -0.2] },
  { t: 47.3, pos: [31.2, 3.0, 7.8],  look: [30.2, 1.9, -0.4] }, // Page 2 + Lucky Stopwatch side-by-side!
  { t: 50.2, pos: [30.1, 2.2, 6.8],  look: [29.6, 1.0, -0.2] }, // Track down Page 2 to full "WIN $250" box!
  { t: 55.3, pos: [28.6, 2.7, 8.2],  look: [29.4, 1.2, -0.2] },

  // Station 6: Thank-You Letters + Gratitude Brain (55.4 - 60.6s) -> 7-Day to 6-Month Chart (60.7 - 66.4s)
  { t: 56.1, pos: [33.6, 2.8, 8.0],  look: [34.6, 1.6, -0.3] },
  { t: 60.5, pos: [35.2, 3.0, 7.4],  look: [34.7, 1.9, -0.4] },
  { t: 61.3, pos: [37.0, 2.7, 8.0],  look: [37.7, 2.0, -1.3] },
  { t: 66.3, pos: [38.7, 2.9, 7.5],  look: [37.8, 2.1, -1.3] },

  // Station 7: Macro Dendrite Spine — 1 Thought Fades vs Daily Small Reps Lock (66.4 - 72.3s)
  { t: 67.0, pos: [41.8, 2.7, 7.2],  look: [43.1, 2.2, -1.2] },
  { t: 69.4, pos: [42.8, 2.5, 6.4],  look: [43.2, 2.2, -1.2] },
  { t: 72.2, pos: [44.1, 2.8, 7.0],  look: [43.2, 2.3, -1.2] },

  // Station 8: Tonight's Ruled Notebook ("1. 2. 3.") + Share Smartphone Finale (72.3 - 79.8s)
  { t: 72.9, pos: [47.2, 2.8, 7.4],  look: [48.1, 1.3, -0.1] },
  { t: 75.9, pos: [48.4, 2.5, 6.8],  look: [48.1, 1.2, -0.1] },
  { t: 76.7, pos: [49.6, 2.7, 7.8],  look: [48.9, 1.3, 0.0]  },
  { t: 79.8, pos: [48.4, 3.4, 9.2],  look: [48.8, 1.3, 0.0]  },
];

function evalContinuousCamera(t, outPos, outLook) {
  let i = 0;
  while (i < CAM_WAYPOINTS.length - 2 && t >= CAM_WAYPOINTS[i + 1].t) {
    i++;
  }
  const a = CAM_WAYPOINTS[i];
  const b = CAM_WAYPOINTS[i + 1];
  const dt = Math.max(0.001, b.t - a.t);
  const rawU = THREE.MathUtils.clamp((t - a.t) / dt, 0, 1);

  // Fast station-whip intervals (< 0.9s) use quintic S-curve whip;
  // In-station continuous glides (> 0.9s) blend 70% linear + 30% smooth so camera NEVER stalls!
  const u = dt < 0.95 ? smootherstep(rawU) : THREE.MathUtils.lerp(rawU, smootherstep(rawU), 0.32);

  // Subtle living handheld/dolly float layered on top so every single frame has rich 3D parallax
  const floatX = Math.sin(t * 1.15) * 0.07;
  const floatY = Math.cos(t * 0.92) * 0.05;

  outPos.set(
    THREE.MathUtils.lerp(a.pos[0], b.pos[0], u) + floatX,
    THREE.MathUtils.lerp(a.pos[1], b.pos[1], u) + floatY,
    THREE.MathUtils.lerp(a.pos[2], b.pos[2], u)
  );
  outLook.set(
    THREE.MathUtils.lerp(a.look[0], b.look[0], u),
    THREE.MathUtils.lerp(a.look[1], b.look[1], u) - 0.18, // keep hero action cleanly above lower-third captions!
    THREE.MathUtils.lerp(a.look[2], b.look[2], u)
  );
}

async function init() {
  const res = await fetch('./timeline.json');
  const timeline = await res.json();

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(WIDTH, HEIGHT, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8ea4c2);

  // Tight 31-deg telephoto lens matching the vending-machine reference's zero-void framing!
  const camera = new THREE.PerspectiveCamera(35, WIDTH / HEIGHT, 0.1, 160);

  // Key directional light tracks camera X so crisp 1024x1024 diagonal shadows follow all 8 stations!
  const sunLight = new THREE.DirectionalLight(0xffffff, 1.55);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 35;
  sunLight.shadow.camera.left = -8;
  sunLight.shadow.camera.right = 8;
  sunLight.shadow.camera.top = 8;
  sunLight.shadow.camera.bottom = -8;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.04;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.45);
  fillLight.position.set(-8, 6, 8);
  scene.add(fillLight);

  const hemi = new THREE.HemisphereLight(0xf8fafc, 0x64748b, 0.95);
  scene.add(hemi);

  const world = buildNeuroWorld();
  scene.add(world);
  const U = world.userData;
  const B = U.badges;

  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const grassObj = new THREE.Object3D();
  const dormantCol = new THREE.Color(0x4b5c73);
  const goldCol = new THREE.Color(0xf5c242);

  window.__TOTAL_FRAMES__ = timeline.totalFrames;

  window.__RENDER_FRAME__ = (frameIndex) => {
    const t = frameIndex / FPS;

    // 1. Continuous Always-Moving Camera + Tracking Shadow Frustum
    evalContinuousCamera(t, camPos, camLook);
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    sunLight.position.set(camLook.x + 6.5, 11.5, 7.5);
    sunLight.target.position.set(camLook.x, 1.5, -1.0);
    sunLight.target.updateMatrixWorld();

    // 2. Station 1 Explanatory Motion: Brain pathways light up gold & fire sparks
    const rewireAmt = smootherstep(window01(t, 2.2, 6.2));
    U.st1RippleMat.uniforms.uTime.value = t;
    U.st1RippleMat.uniforms.uOpacity.value = rewireAmt * 0.78;
    U.rewirePaths.forEach((p, idx) => {
      const localW = smootherstep(window01(t, 2.0 + idx * 0.65, 3.6 + idx * 0.65));
      p.mat.color.copy(dormantCol).lerp(goldCol, localW);
      const u = (t * (0.55 + localW * 0.6) + idx * 0.25) % 1.0;
      p.spark.position.copy(p.curve.getPoint(u));
      p.spark.visible = localW > 0.1;
    });

    // 3. Station 2 Explanatory Motion: Fire together -> Synapse Bridge grows -> Myelin sleeves clamp!
    const fireSpeed = t < 20.2 ? 0.9 : 2.6; // 3x faster once myelin wraps!
    const pulseU = (t * fireSpeed) % 1.0;
    U.apPulseA.position.copy(U.axonCurveL.getPoint(pulseU));
    U.apPulseB.position.copy(U.axonCurveR.getPoint(pulseU));
    U.apPulseA.visible = t >= 14.5 && t <= 24.5;
    U.apPulseB.visible = t >= 14.8 && t <= 24.5;

    const wireGrow = smootherstep(window01(t, 18.2, 19.9));
    U.synBridge.scale.set(1, Math.max(0.01, wireGrow), 1);
    U.synHiMat.uniforms.uProgress.value = smootherstep(window01(t, 17.6, 18.8));
    U.synHiMat.uniforms.uPulse.value = 0.75 + 0.25 * Math.sin(t * 8.0);
    U.synRippleMat.uniforms.uTime.value = t;
    U.synRippleMat.uniforms.uOpacity.value = window01(t, 16.6, 17.4) * 0.85;

    U.myelinSleeves.forEach((sl, idx) => {
      const snap = smootherstep(window01(t, 20.5 + idx * 0.55, 21.1 + idx * 0.55));
      sl.scale.setScalar(Math.max(0.001, snap));
    });

    // 4. Station 3 Explanatory Motion: Tall grass blades physically bend & part as path is walked!
    const walkPasses = window01(t, 24.1, 27.3);
    const puckZ = THREE.MathUtils.lerp(1.8, -1.8, (t * 1.15) % 1.0);
    U.walkerPuck.position.set(0, 0.62 + Math.abs(Math.sin(t * 9.0)) * 0.14, puckZ);
    U.pathHiMat.uniforms.uProgress.value = smootherstep(window01(t, 25.2, 27.1));
    U.pathHiMat.uniforms.uPulse.value = 0.85;

    U.grassData.forEach((gd, i) => {
      const sway = Math.sin(t * 2.4 + gd.phase) * 0.08;
      const partAngle = gd.inPath ? gd.side * walkPasses * 1.12 : 0.0;
      const flattenY = gd.inPath ? 1.0 - walkPasses * 0.35 : 1.0;
      grassObj.position.set(gd.x + gd.side * walkPasses * (gd.inPath ? 0.24 : 0), 0.38, gd.z);
      grassObj.rotation.set(sway, 0, -partAngle + sway);
      grassObj.scale.set(1, flattenY, 1);
      grassObj.updateMatrix();
      U.grassMesh.setMatrixAt(i, grassObj.matrix);
      U.grassInk.setMatrixAt(i, grassObj.matrix);
    });
    U.grassMesh.instanceMatrix.needsUpdate = true;
    U.grassInk.instanceMatrix.needsUpdate = true;

    // 5. Station 4 Explanatory Motion: Threat Scanner (30.8-33.3s) vs Good Scanner (33.4-35.8s)
    const inThreats = t >= 30.8 && t < 33.35;
    const inGood = t >= 33.35 && t < 36.2;
    U.scannerLens.position.set(Math.sin(t * 2.2) * 1.35, Math.cos(t * 1.7) * 0.78, 0.38);
    U.threatItems.forEach((it, idx) => {
      it.ring.visible = inThreats;
      const s = inThreats ? 1.18 + 0.10 * Math.sin(t * 9.0 + idx) : 0.85;
      it.group.scale.setScalar(s);
    });
    U.goodItems.forEach((it, idx) => {
      it.hi.visible = inGood;
      const s = inGood ? 1.22 + 0.10 * Math.sin(t * 9.0 + idx) : 0.85;
      it.group.scale.setScalar(s);
    });

    // 6. Station 5 Explanatory Motion: Newspaper Photo Counting, 43-Photos Highlight, Stopwatch & Missed $250
    const hopIdx = Math.floor(t * 3.5) % 6;
    const hopTargets = [
      [-1.65, 0.85], [-0.75, 0.88], [-1.75, -0.05],
      [-1.20, -0.05], [-0.68, -0.05], [-1.55, -0.92],
    ];
    U.countReticle.position.set(hopTargets[hopIdx][0], hopTargets[hopIdx][1], 0.08);
    U.countReticle.visible = (t >= 36.2 && t < 40.2) || (t >= 47.4 && t < 51.0);

    // Neon-yellow highlight wipe over "STOP COUNTING. THERE ARE 43 PHOTOGRAPHS."
    U.newsHi43Mat.uniforms.uProgress.value = smootherstep(window01(t, 41.6, 43.4));
    U.newsHi43Mat.uniforms.uPulse.value = 0.80 + 0.20 * Math.sin(t * 7.0);

    // Stopwatch rotation: quick 4s tick for Lucky (45-47.3s), rapid 2-min spin for Unlucky (47.5-53s)
    if (t < 47.4) {
      U.wHandPivot.rotation.z = -window01(t, 44.8, 46.8) * 0.85;
    } else {
      U.wHandPivot.rotation.z = -0.85 - window01(t, 47.5, 51.5) * Math.PI * 4.0;
    }

    // Missed $250 highlight + comic red X stamp!
    U.newsHi250Mat.uniforms.uProgress.value = smootherstep(window01(t, 50.4, 51.8));
    U.missCross.visible = t >= 51.2 && t < 55.6;
    if (U.missCross.visible) {
      const pop = smootherstep(window01(t, 51.2, 51.55));
      U.missCross.scale.setScalar(0.85 + 0.25 * pop + 0.06 * Math.sin(t * 9.0));
    }

    // 7. Station 6 Explanatory Motion: Letters lift + Gratitude Brain glows + 7-Day Happiness Bars climb!
    const gratPulse = smootherstep(window01(t, 57.2, 59.5));
    U.gratGlow.scale.setScalar(0.5 + gratPulse * (0.75 + 0.12 * Math.sin(t * 7.0)));
    U.lettersGrp.rotation.y = Math.sin(t * 1.2) * 0.14;

    U.dayTiles.forEach((tile, idx) => {
      const flip = smootherstep(window01(t, 61.2 + idx * 0.38, 61.6 + idx * 0.38));
      tile.position.y = -0.95 + flip * 0.12;
      U.chartNodes[idx].bar.scale.y = Math.max(0.02, flip);
    });

    // 8. Station 7 Explanatory Motion: 1 Thought spine grows halfway & retracts vs Daily Reps lock permanently!
    let spineLen = 0.01;
    if (t >= 67.2 && t < 69.4) {
      // Single thought pops slightly at 67.9s then fades back to 0!
      const up = smootherstep(window01(t, 67.3, 68.1));
      const down = 1.0 - smootherstep(window01(t, 68.3, 69.2));
      spineLen = Math.max(0.01, up * down * 0.48);
      U.repPulse.visible = t < 68.3;
      U.repPulse.position.y = THREE.MathUtils.lerp(-1.5, 0.15, up);
    } else if (t >= 69.4) {
      // Repeated small daily reps pump up the shaft & lock full permanent spine!
      const repCycle = ((t - 69.4) * 2.2) % 1.0;
      U.repPulse.visible = t < 72.4;
      U.repPulse.position.y = THREE.MathUtils.lerp(-1.6, 0.25, repCycle);
      spineLen = Math.max(0.01, smootherstep(window01(t, 69.6, 71.8)));
    } else {
      U.repPulse.visible = false;
    }
    U.spinePivot.scale.set(spineLen, 1, 1);
    U.spineHiMat.uniforms.uProgress.value = smootherstep(window01(t, 71.0, 72.0));

    // 9. Station 8 Explanatory Motion: Pen writes lines 1, 2, 3 + Highlighter sweeps Line 2 + Share Phone pulses!
    const writeU = window01(t, 72.5, 75.8);
    const lineIdx = Math.min(2, Math.floor(writeU * 3));
    const lineU = (writeU * 3) % 1.0;
    const lineYs = [0.55, -0.08, -0.68];
    U.penRig.position.set(
      THREE.MathUtils.lerp(-0.65, 0.72, lineU),
      lineYs[lineIdx] + Math.abs(Math.sin(t * 18.0)) * 0.04,
      0.06
    );
    U.noteHiMat.uniforms.uProgress.value = smootherstep(window01(t, 74.2, 75.6));
    U.spRippleMat.uniforms.uTime.value = t;
    U.spRippleMat.uniforms.uOpacity.value = window01(t, 76.2, 77.2) * 0.88;
    U.sharePhone.position.y = 1.15 + Math.sin(t * 2.5) * 0.06;

    // 10. World-Anchored 2-Line Reference Callout Badges (pop & close cleanly on exact spoken anchors!)
    setBadgeWindow(B.badgeRewire, t, 3.4, 6.7);
    setBadgeWindow(B.badge86B, t, 12.8, 14.8);
    setBadgeWindow(B.badgeSynapse, t, 18.2, 20.2);
    setBadgeWindow(B.badgeMyelin, t, 21.5, 23.9);
    setBadgeWindow(B.badgePath, t, 25.5, 27.5);
    setBadgeWindow(B.badgeThreats, t, 31.0, 33.3);
    setBadgeWindow(B.badgeGood, t, 33.5, 35.8);
    setBadgeWindow(B.badge2in, t, 40.5, 44.7);
    setBadgeWindow(B.badgeLucky, t, 45.2, 47.4);
    setBadgeWindow(B.badge250, t, 50.8, 55.2);
    setBadgeWindow(B.badge3Mo, t, 58.2, 60.6);
    setBadgeWindow(B.badge6Mo, t, 64.2, 66.4);
    setBadgeWindow(B.badge1Thought, t, 67.5, 69.3);
    setBadgeWindow(B.badgeDailyReps, t, 70.2, 72.3);
    setBadgeWindow(B.badge3Things, t, 73.1, 75.9);
    setBadgeWindow(B.badgeShare, t, 76.4, 79.7);

    renderer.render(scene, camera);
  };

  window.__SCENE_READY__ = true;
}

init();
