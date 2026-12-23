import * as THREE from 'three';
import {
  createBrushedMetalTexture,
  createPowderCoatTexture,
  createRoundedRectShape,
} from './studioUtils';

export interface InjectorMachineRig {
  group: THREE.Group;
  update: (elapsed: number, cycleActive: number, explodeAmount: number) => void;
  dispose: () => void;
}

function createGraduationTexture(maxAniso: number): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(244,244,245,0.78)';
  ctx.fillStyle = 'rgba(244,244,245,0.85)';
  ctx.font = '500 18px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';

  for (let i = 0; i <= 20; i++) {
    const y = h - 42 - (i / 20) * (h - 84);
    const isMajor = i % 5 === 0;
    const isMid = i % 2 === 0 && !isMajor;
    ctx.lineWidth = isMajor ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(64, y);
    ctx.lineTo(isMajor ? 108 : isMid ? 92 : 82, y);
    ctx.stroke();

    if (isMajor && i > 0) {
      ctx.fillText(`${i * 5}`, 116, y + 6);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createGaugeTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.46;

  ctx.fillStyle = '#0e1013';
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
  ctx.stroke();

  // Radial scale ticks
  const startAngle = Math.PI * 0.75;
  const endAngle = Math.PI * 2.25;
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const angle = startAngle + t * (endAngle - startAngle);
    const isMajor = i % 5 === 0;
    const inner = r - (isMajor ? 40 : 24);
    const outer = r - 12;
    ctx.strokeStyle = i >= 32 ? 'rgba(248,113,113,0.9)' : 'rgba(244,244,245,0.88)';
    ctx.lineWidth = isMajor ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    ctx.stroke();
  }

  ctx.fillStyle = '#d4d4d8';
  ctx.font = '500 26px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PRESSURE', cx, cy + 72);
  ctx.fillStyle = '#71717a';
  ctx.font = '400 20px "IBM Plex Mono", monospace';
  ctx.fillText('MONITOR', cx, cy + 100);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createControlDisplayTexture(maxAniso: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAniso;
  return { canvas, ctx, texture };
}

function drawControlDisplay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsed: number,
  active: number
) {
  ctx.fillStyle = '#080a0d';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.fillStyle = active > 0.25 ? '#fafafa' : '#a1a1aa';
  ctx.font = '500 24px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(active > 0.25 ? 'SPRAY & TEST CYCLE' : 'BENCH READY', 28, 52);

  ctx.fillStyle = '#71717a';
  ctx.font = '400 18px "IBM Plex Mono", monospace';
  ctx.fillText(active > 0.25 ? '4 CYLINDERS  ·  ULTRASONIC ON' : '4 CYLINDERS  ·  STANDBY', 28, 84);

  // Subtle bar waveform for the 4 injector pulses
  for (let i = 0; i < 4; i++) {
    const bx = 28 + i * 116;
    const by = 114;
    const bw = 96;
    const bh = 46;
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, bw, bh);

    const pulse = active > 0.15 ? 0.35 + 0.55 * Math.abs(Math.sin(elapsed * 6.0 + i * 0.95)) : 0.12;
    const fillW = (bw - 8) * (active * pulse + (1 - active) * 0.15);
    ctx.fillStyle = active > 0.2 ? 'rgba(244,244,245,0.85)' : 'rgba(161,161,170,0.45)';
    ctx.fillRect(bx + 4, by + 16, fillW, 14);
  }
}

export function createInjectorMachineModel(
  isSoftwareGl: boolean,
  maxAniso = 4
): InjectorMachineRig {
  const group = new THREE.Group();
  group.name = 'injector-cleaning-machine';

  const brushedTex = createBrushedMetalTexture(maxAniso);
  const powderTex = createPowderCoatTexture(maxAniso);
  const gradTex = createGraduationTexture(maxAniso);
  const gaugeTex = createGaugeTexture(maxAniso);
  const oled = createControlDisplayTexture(maxAniso);
  drawControlDisplay(oled.ctx, oled.canvas.width, oled.canvas.height, 0, 0);
  oled.texture.needsUpdate = true;

  // Materials — varied roughness & metalness between adjacent parts
  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x1e2024,
    roughness: 0.62,
    metalness: 0.28,
    bumpMap: powderTex,
    bumpScale: 0.008,
  });
  const chassisDarkMat = new THREE.MeshStandardMaterial({
    color: 0x121316,
    roughness: 0.72,
    metalness: 0.22,
  });
  const brushedAlumMat = new THREE.MeshPhysicalMaterial({
    color: 0xd0d5dc,
    map: brushedTex,
    metalness: 0.94,
    roughness: 0.24,
    anisotropy: 0.7,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe4e7eb,
    metalness: 0.98,
    roughness: 0.1,
  });
  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x111214,
    roughness: 0.88,
    metalness: 0.04,
  });
  const ceramicMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f4f0,
    roughness: 0.22,
    metalness: 0.02,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
  });
  const coilBodyMat = new THREE.MeshStandardMaterial({
    color: 0x181a1f,
    roughness: 0.45,
    metalness: 0.35,
  });
  const oRingMat = new THREE.MeshStandardMaterial({
    color: 0xb94a2e,
    roughness: 0.75,
    metalness: 0.05,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeaf0f6,
    roughness: 0.06,
    metalness: 0.0,
    transmission: isSoftwareGl ? 0 : 0.82,
    thickness: 0.12,
    ior: 1.5,
    transparent: true,
    opacity: isSoftwareGl ? 0.32 : 0.94,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const shieldGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    roughness: 0.1,
    metalness: 0.0,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const fluidMat = new THREE.MeshPhysicalMaterial({
    color: 0xc88b3a,
    roughness: 0.12,
    metalness: 0.05,
    transparent: true,
    opacity: 0.78,
    clearcoat: 0.9,
  });
  const bathWaterMat = new THREE.MeshPhysicalMaterial({
    color: 0x94a3b8,
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0.55,
    clearcoat: 1.0,
  });
  const oledMat = new THREE.MeshStandardMaterial({
    map: oled.texture,
    emissive: 0xffffff,
    emissiveMap: oled.texture,
    emissiveIntensity: 0.9,
    roughness: 0.18,
    metalness: 0.1,
  });

  // 1. Rubber leveling feet (bottom sits flush at y = 0)
  const footGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.1, 20);
  const footPositions: [number, number][] = [
    [-1.42, -0.78],
    [1.42, -0.78],
    [-1.42, 0.82],
    [1.42, 0.82],
  ];
  footPositions.forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(footGeo, rubberMat);
    foot.position.set(fx, 0.05, fz);
    foot.castShadow = true;
    foot.receiveShadow = true;
    group.add(foot);
  });

  // 2. Lower benchtop deck base
  const baseShape = createRoundedRectShape(3.32, 1.98, 0.08);
  const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: 0.62,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 3,
  });
  baseGeo.rotateX(Math.PI / 2);
  const baseMesh = new THREE.Mesh(baseGeo, chassisMat);
  baseMesh.position.set(0, 0.72, 0.02);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  // Machined aluminum perimeter trim rails on left/right edges
  const trimRailGeo = new THREE.BoxGeometry(0.035, 0.62, 1.92);
  [-1.68, 1.68].forEach((tx) => {
    const rail = new THREE.Mesh(trimRailGeo, brushedAlumMat);
    rail.position.set(tx, 0.42, 0.02);
    rail.castShadow = true;
    group.add(rail);
  });

  // 3. Upper rear tower housing (holds fuel rail backdrop, gauge, vents)
  const towerShape = createRoundedRectShape(3.26, 1.64, 0.07);
  const towerGeo = new THREE.ExtrudeGeometry(towerShape, {
    depth: 0.86,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 3,
  });
  const towerMesh = new THREE.Mesh(towerGeo, chassisMat);
  towerMesh.position.set(0, 1.54, -0.94);
  towerMesh.castShadow = true;
  towerMesh.receiveShadow = true;
  group.add(towerMesh);

  // Recessed brushed aluminum backplate behind the 4 glass cylinders
  const backplateGeo = new THREE.BoxGeometry(2.14, 1.26, 0.03);
  const backplate = new THREE.Mesh(backplateGeo, chassisDarkMat);
  backplate.position.set(-0.42, 1.52, -0.055);
  group.add(backplate);

  // Subtle vertical brushed framing strips flanking the tower
  const towerTrimGeo = new THREE.BoxGeometry(0.03, 1.62, 0.03);
  [-1.62, 1.62].forEach((tx) => {
    const trim = new THREE.Mesh(towerTrimGeo, brushedAlumMat);
    trim.position.set(tx, 1.54, -0.06);
    group.add(trim);
  });

  // Top brushed handle/crown strip
  const crownGeo = new THREE.BoxGeometry(3.28, 0.032, 0.9);
  const crown = new THREE.Mesh(crownGeo, brushedAlumMat);
  crown.position.set(0, 2.385, -0.51);
  group.add(crown);

  // 4. Angled front control console panel
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(-0.42, 0.74, 0.72);
  consoleGroup.rotation.x = -0.34;
  group.add(consoleGroup);

  const consoleHousing = new THREE.Mesh(
    new THREE.BoxGeometry(2.08, 0.42, 0.14),
    chassisDarkMat
  );
  consoleHousing.castShadow = true;
  consoleGroup.add(consoleHousing);

  const oledScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.31), oledMat);
  oledScreen.position.set(-0.18, 0.01, 0.073);
  consoleGroup.add(oledScreen);

  // Tactile buttons (left side of OLED)
  const btnGeo = new THREE.CylinderGeometry(0.038, 0.042, 0.04, 24);
  btnGeo.rotateX(Math.PI / 2);
  const btnColors = [0xd4d4d8, 0x52525b];
  btnColors.forEach((col, i) => {
    const btn = new THREE.Mesh(
      btnGeo,
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.4 })
    );
    btn.position.set(-0.84, 0.07 - i * 0.14, 0.08);
    consoleGroup.add(btn);
  });

  // Rotary pressure adjuster knob + toggle switches (right side of OLED)
  const knobGeo = new THREE.CylinderGeometry(0.075, 0.082, 0.075, 28);
  knobGeo.rotateX(Math.PI / 2);
  const knob = new THREE.Mesh(knobGeo, brushedAlumMat);
  knob.position.set(0.54, 0.01, 0.095);
  consoleGroup.add(knob);

  const knobCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.056, 0.015, 24).rotateX(Math.PI / 2),
    chassisDarkMat
  );
  knobCap.position.set(0.54, 0.01, 0.135);
  consoleGroup.add(knobCap);

  [-0.08, 0.08].forEach((ty) => {
    const switchPlate = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.03), brushedAlumMat);
    switchPlate.position.set(0.84, ty, 0.075);
    consoleGroup.add(switchPlate);
    const rocker = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.035, 0.04), chassisMat);
    rocker.position.set(0.84, ty, 0.09);
    consoleGroup.add(rocker);
  });

  // 5. Recessed ultrasonic cleaning basin on the lower front deck
  consoleGroup.position.set(-0.42, 0.54, 0.98);
  consoleGroup.rotation.x = -0.22;

  const basinFrameGeo = new THREE.BoxGeometry(1.48, 0.045, 0.56);
  const basinFrame = new THREE.Mesh(basinFrameGeo, brushedAlumMat);
  basinFrame.position.set(-0.48, 0.75, 0.56);
  group.add(basinFrame);

  const basinInner = new THREE.Mesh(
    new THREE.BoxGeometry(1.36, 0.04, 0.44),
    new THREE.MeshStandardMaterial({ color: 0x20242b, roughness: 0.3, metalness: 0.85 })
  );
  basinInner.position.set(-0.48, 0.756, 0.56);
  group.add(basinInner);

  const bathSurfaceGeo = new THREE.PlaneGeometry(1.32, 0.4, 24, 8);
  bathSurfaceGeo.rotateX(-Math.PI / 2);
  const bathSurface = new THREE.Mesh(bathSurfaceGeo, bathWaterMat);
  bathSurface.position.set(-0.48, 0.778, 0.56);
  group.add(bathSurface);

  // 6. Four graduated glass test cylinders + fluid columns + spray cones
  const cylinderX = [-1.14, -0.66, -0.18, 0.3];
  const fluidMeshes: THREE.Mesh[] = [];
  const sprayMeshes: THREE.Mesh[] = [];
  const gradMat = new THREE.MeshBasicMaterial({
    map: gradTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.85,
  });

  const cylGlassGeo = new THREE.CylinderGeometry(0.145, 0.145, 0.82, 28, 1, true);
  const cylRimGeo = new THREE.TorusGeometry(0.145, 0.012, 10, 28);
  cylRimGeo.rotateX(Math.PI / 2);
  const socketGeo = new THREE.CylinderGeometry(0.175, 0.19, 0.06, 28);
  const fluidGeo = new THREE.CylinderGeometry(0.132, 0.132, 0.62, 24);
  fluidGeo.translate(0, 0.31, 0); // pivot at bottom of fluid column
  const gradDecalGeo = new THREE.CylinderGeometry(0.148, 0.148, 0.76, 20, 1, true, -0.85, 1.7);
  const sprayGeo = new THREE.ConeGeometry(0.115, 0.52, 24, 1, true);
  sprayGeo.translate(0, -0.26, 0);

  const sprayMat = new THREE.MeshBasicMaterial({
    color: 0xf4f4f5,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  cylinderX.forEach((cx, idx) => {
    const cz = 0.12;
    const socket = new THREE.Mesh(socketGeo, brushedAlumMat);
    socket.position.set(cx, 0.77, cz);
    socket.castShadow = true;
    group.add(socket);

    const fluid = new THREE.Mesh(fluidGeo, fluidMat);
    fluid.position.set(cx, 0.80, cz);
    fluid.scale.y = 0.25 + idx * 0.03;
    group.add(fluid);
    fluidMeshes.push(fluid);

    const glass = new THREE.Mesh(cylGlassGeo, glassMat);
    glass.position.set(cx, 1.21, cz);
    glass.renderOrder = 4;
    group.add(glass);

    const grad = new THREE.Mesh(gradDecalGeo, gradMat);
    grad.position.set(cx, 1.21, cz);
    grad.renderOrder = 5;
    group.add(grad);

    const rim = new THREE.Mesh(cylRimGeo, chromeMat);
    rim.position.set(cx, 1.62, cz);
    group.add(rim);

    const spray = new THREE.Mesh(sprayGeo, sprayMat);
    spray.position.set(cx, 1.66, cz);
    spray.renderOrder = 3;
    group.add(spray);
    sprayMeshes.push(spray);
  });

  // 7. Liftable fuel rail & 4 detailed multi-part fuel injectors (exploded view group)
  const railAssembly = new THREE.Group();
  const railBaseY = 1.88;
  railAssembly.position.set(0, railBaseY, 0.12);
  group.add(railAssembly);

  // Support rods anchored to tower
  [-1.28, 0.44].forEach((sx) => {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.56, 16).rotateX(Math.PI / 2),
      chromeMat
    );
    post.position.set(sx, 1.88, -0.02);
    group.add(post);
  });

  // Machined aluminum fuel rail bar
  const railBarShape = createRoundedRectShape(1.94, 0.18, 0.03);
  const railBarGeo = new THREE.ExtrudeGeometry(railBarShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  const railBar = new THREE.Mesh(railBarGeo, brushedAlumMat);
  railBar.position.set(-0.42, 0.04, -0.11);
  railBar.castShadow = true;
  railAssembly.add(railBar);

  // End hex caps on rail
  [-1.42, 0.58].forEach((ex) => {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, 0.06, 6).rotateZ(Math.PI / 2),
      chromeMat
    );
    cap.position.set(ex, 0.04, 0);
    railAssembly.add(cap);
  });

  // Multi-part LatheGeometry fuel injector profile
  const injectorProfile = [
    new THREE.Vector2(0.0, -0.26),
    new THREE.Vector2(0.028, -0.26),
    new THREE.Vector2(0.038, -0.20),
    new THREE.Vector2(0.056, -0.16),
    new THREE.Vector2(0.056, -0.05),
    new THREE.Vector2(0.068, -0.03),
    new THREE.Vector2(0.068, 0.08),
    new THREE.Vector2(0.048, 0.10),
    new THREE.Vector2(0.045, 0.18),
    new THREE.Vector2(0.0, 0.18),
  ];
  const injBodyGeo = new THREE.LatheGeometry(injectorProfile, 24);
  const oRingGeo = new THREE.TorusGeometry(0.046, 0.011, 10, 20);
  oRingGeo.rotateX(Math.PI / 2);

  cylinderX.forEach((cx) => {
    const inj = new THREE.Group();
    inj.position.set(cx, -0.12, 0);

    const body = new THREE.Mesh(injBodyGeo, coilBodyMat);
    body.castShadow = true;
    inj.add(body);

    const metalCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.058, 0.06, 20),
      chromeMat
    );
    metalCollar.position.y = -0.11;
    inj.add(metalCollar);

    const oRingTop = new THREE.Mesh(oRingGeo, oRingMat);
    oRingTop.position.y = 0.12;
    inj.add(oRingTop);

    const oRingBot = new THREE.Mesh(oRingGeo, oRingMat);
    oRingBot.position.y = -0.18;
    inj.add(oRingBot);

    const connPlug = new THREE.Mesh(
      new THREE.BoxGeometry(0.065, 0.085, 0.08),
      chassisDarkMat
    );
    connPlug.position.set(0, 0.06, 0.075);
    connPlug.rotation.x = 0.25;
    inj.add(connPlug);

    railAssembly.add(inj);
  });

  // Braided stainless supply hose curving from tower left into rail
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.42, 1.88, 0.12),
    new THREE.Vector3(-1.58, 1.72, 0.12),
    new THREE.Vector3(-1.56, 1.24, 0.06),
    new THREE.Vector3(-1.46, 0.96, -0.08),
  ]);
  const hoseMesh = new THREE.Mesh(
    new THREE.TubeGeometry(hoseCurve, 28, 0.026, 10, false),
    brushedAlumMat
  );
  hoseMesh.castShadow = true;
  group.add(hoseMesh);

  // 8. Analog pressure gauge (upper right of tower)
  const gaugeGroup = new THREE.Group();
  gaugeGroup.position.set(1.14, 1.98, -0.045);
  group.add(gaugeGroup);

  const bezel = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.032, 14, 36),
    chromeMat
  );
  gaugeGroup.add(bezel);

  const gaugeFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.23, 36),
    new THREE.MeshStandardMaterial({
      map: gaugeTex,
      roughness: 0.35,
      metalness: 0.1,
    })
  );
  gaugeFace.position.z = 0.008;
  gaugeGroup.add(gaugeFace);

  const needlePivot = new THREE.Group();
  needlePivot.position.z = 0.018;
  const needle = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.17, 0.008),
    new THREE.MeshStandardMaterial({ color: 0xf87171, roughness: 0.3, metalness: 0.2 })
  );
  needle.position.y = 0.065;
  needlePivot.add(needle);
  const needleCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.02, 16).rotateX(Math.PI / 2),
    chromeMat
  );
  needlePivot.add(needleCap);
  needlePivot.rotation.z = Math.PI * 0.72;
  gaugeGroup.add(needlePivot);

  // 9. Dedicated Spark Plug Cleaning & Testing Bay (right lower deck)
  const sparkBay = new THREE.Group();
  sparkBay.position.set(1.06, 0.74, 0.42);
  group.add(sparkBay);

  const sparkBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.22, 0.68),
    chassisDarkMat
  );
  sparkBase.position.y = 0.11;
  sparkBase.castShadow = true;
  sparkBay.add(sparkBase);

  const sparkTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.025, 0.7),
    brushedAlumMat
  );
  sparkTrim.position.y = 0.225;
  sparkBay.add(sparkTrim);

  // Hinged smoked acrylic safety shield
  const shield = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.48, 0.025),
    shieldGlassMat
  );
  shield.position.set(0, 0.6, -0.22);
  shield.rotation.x = -0.35;
  shield.renderOrder = 6;
  sparkBay.add(shield);

  // Spark plugs (ceramic insulator + hex body + electrodes)
  const sparkGlowLights: THREE.Mesh[] = [];
  const sparkFlashMat = new THREE.MeshBasicMaterial({
    color: 0xdbeafe,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
  });

  [-0.2, 0.2].forEach((px) => {
    const plug = new THREE.Group();
    plug.position.set(px, 0.24, 0.02);

    const hexShell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, 0.09, 6),
      chromeMat
    );
    hexShell.position.y = 0.045;
    plug.add(hexShell);

    const insulator = new THREE.Mesh(
      new THREE.CylinderGeometry(0.046, 0.052, 0.22, 20),
      ceramicMat
    );
    insulator.position.y = 0.19;
    plug.add(insulator);

    // Ribbed rings
    [0.14, 0.18, 0.22, 0.26].forEach((ry) => {
      const rib = new THREE.Mesh(
        new THREE.TorusGeometry(0.048, 0.008, 8, 20).rotateX(Math.PI / 2),
        ceramicMat
      );
      rib.position.y = ry;
      plug.add(rib);
    });

    const terminal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.026, 0.08, 16),
      chromeMat
    );
    terminal.position.y = 0.34;
    plug.add(terminal);

    // Subtle spark arc glow sprite near base electrode observation window
    const sparkCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 12, 12),
      sparkFlashMat
    );
    sparkCore.position.set(0, 0.39, 0);
    plug.add(sparkCore);
    sparkGlowLights.push(sparkCore);

    sparkBay.add(plug);
  });

  // 10. Rear ventilation louver grilles (for crisp rear/side 360° orbit)
  const louverGeo = new THREE.BoxGeometry(1.18, 0.032, 0.04);
  const louverCount = 12;
  const louvers = new THREE.InstancedMesh(louverGeo, chassisDarkMat, louverCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < louverCount; i++) {
    dummy.position.set(-0.52, 1.98 - i * 0.08, -0.96);
    dummy.rotation.set(0.32, 0, 0);
    dummy.updateMatrix();
    louvers.setMatrixAt(i, dummy.matrix);
  }
  louvers.instanceMatrix.needsUpdate = true;
  louvers.computeBoundingSphere();
  group.add(louvers);

  // Rear service nameplate & IEC power inlet
  const iecHousing = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.05), chassisDarkMat);
  iecHousing.position.set(1.06, 0.56, -0.98);
  group.add(iecHousing);

  const rearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.32, 0.02), brushedAlumMat);
  rearPlate.position.set(0.92, 1.48, -0.965);
  group.add(rearPlate);

  // Rear hex fastener bolts via InstancedMesh
  const boltGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.02, 6);
  boltGeo.rotateX(Math.PI / 2);
  const boltPositions: [number, number, number][] = [
    [-1.52, 2.24, -0.965],
    [1.52, 2.24, -0.965],
    [-1.52, 0.86, -0.965],
    [1.52, 0.86, -0.965],
    [-1.52, 0.24, -0.965],
    [1.52, 0.24, -0.965],
    [-1.52, 2.24, -0.05],
    [1.52, 2.24, -0.05],
  ];
  const bolts = new THREE.InstancedMesh(boltGeo, chromeMat, boltPositions.length);
  boltPositions.forEach(([bx, by, bz], i) => {
    dummy.position.set(bx, by, bz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    bolts.setMatrixAt(i, dummy.matrix);
  });
  bolts.instanceMatrix.needsUpdate = true;
  bolts.computeBoundingSphere();
  group.add(bolts);

  let lastOledUpdate = -1;

  function update(elapsed: number, cycleActive: number, explodeAmount: number) {
    // Gently elevate rail assembly during inspection / exploded view
    railAssembly.position.y = railBaseY + explodeAmount * 0.34;

    // Animated pressure gauge needle (swings from low rest to mid-working angle)
    const targetNeedle =
      Math.PI * 0.72 - cycleActive * (Math.PI * 0.92 + Math.sin(elapsed * 4.5) * 0.05);
    needlePivot.rotation.z = targetNeedle;

    // Animated spray cones inside graduated glass cylinders
    sprayMat.opacity = cycleActive * (0.24 + 0.12 * Math.sin(elapsed * 16.0));
    sprayMeshes.forEach((sm, idx) => {
      const pulse = 0.86 + 0.22 * Math.sin(elapsed * 14.0 + idx * 1.1);
      sm.scale.set(pulse, 0.92 + 0.1 * Math.cos(elapsed * 12 + idx), pulse);
    });

    // Animated fluid fill height inside each graduated cylinder
    fluidMeshes.forEach((fm, idx) => {
      const cycleFill = (elapsed * 0.22 + idx * 0.06) % 1;
      const idleLevel = 0.28 + idx * 0.03;
      const activeLevel = 0.24 + 0.62 * cycleFill;
      fm.scale.y = THREE.MathUtils.lerp(idleLevel, activeLevel, cycleActive);
    });

    // Subtle spark plug flash pulse during active test
    const flash = Math.pow(Math.max(0, Math.sin(elapsed * 18.0)), 6);
    sparkFlashMat.opacity = cycleActive * flash * 0.88;

    // Subtle ultrasonic bath surface shimmer
    bathSurface.position.y = 0.778 + Math.sin(elapsed * 9.0) * 0.002 * cycleActive;

    // Update OLED canvas at modest cadence (never every frame if idle)
    if (elapsed - lastOledUpdate > (isSoftwareGl ? 0.35 : 0.08)) {
      lastOledUpdate = elapsed;
      drawControlDisplay(oled.ctx, oled.canvas.width, oled.canvas.height, elapsed, cycleActive);
      oled.texture.needsUpdate = true;
    }
  }

  function dispose() {
    brushedTex.dispose();
    powderTex.dispose();
    gradTex.dispose();
    gaugeTex.dispose();
    oled.texture.dispose();
    group.traverse((child) => {
      if (child instanceof THREE.Mesh || child instanceof THREE.InstancedMesh) {
        child.geometry?.dispose();
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => m?.dispose());
      }
    });
  }

  return { group, update, dispose };
}
