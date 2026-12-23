import * as THREE from 'three';
import { createBrushedMetalTexture, createRoundedRectShape } from './studioUtils';

export interface DiagnosticScannerRig {
  group: THREE.Group;
  update: (elapsed: number, scanActive: number, kickstandOpen: number) => void;
  dispose: () => void;
}

function drawScannerInterface(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsed: number,
  scanActive: number
) {
  // Deep monochrome obsidian diagnostic screen
  ctx.fillStyle = '#07080b';
  ctx.fillRect(0, 0, w, h);

  // Subtle background engineering grid
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Top interface bar
  ctx.fillStyle = '#101216';
  ctx.fillRect(0, 0, w, 68);
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.moveTo(0, 68);
  ctx.lineTo(w, 68);
  ctx.stroke();

  ctx.fillStyle = '#f4f4f5';
  ctx.font = '600 22px "Outfit", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('VEHICLE SYSTEM DIAGNOSTICS', 34, 42);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '400 16px "IBM Plex Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(scanActive > 0.25 ? 'SCANNING CONTROL MODULES' : 'DIAGNOSTIC INTERFACE READY', w - 34, 42);

  // Left vehicle schematic panel
  const sx = 34;
  const sy = 96;
  const sw = 600;
  const sh = 310;
  ctx.fillStyle = 'rgba(17,19,24,0.85)';
  ctx.fillRect(sx, sy, sw, sh);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(sx, sy, sw, sh);

  // Minimalist side-profile chassis wireframe inside schematic
  ctx.strokeStyle = 'rgba(244,244,245,0.72)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(sx + 64, sy + 216);
  ctx.lineTo(sx + 80, sy + 162);
  ctx.lineTo(sx + 188, sy + 144);
  ctx.lineTo(sx + 276, sy + 92);
  ctx.lineTo(sx + 448, sy + 92);
  ctx.lineTo(sx + 532, sy + 150);
  ctx.lineTo(sx + 542, sy + 216);
  ctx.closePath();
  ctx.stroke();

  // Wheels
  [sx + 152, sx + 452].forEach((wx) => {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wx, sy + 218, 38, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(wx, sy + 218, 18, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Drivetrain & electronic node links inside schematic
  ctx.strokeStyle = 'rgba(147,197,253,0.7)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(sx + 160, sy + 178);
  ctx.lineTo(sx + 446, sy + 178);
  ctx.stroke();

  const nodes = [
    { x: sx + 174, y: sy + 170, label: 'ENGINE' },
    { x: sx + 258, y: sy + 142, label: 'ECU' },
    { x: sx + 340, y: sy + 178, label: 'IGNITION' },
    { x: sx + 422, y: sy + 156, label: 'SENSORS' },
  ];
  nodes.forEach((n, idx) => {
    const pulse = scanActive > 0.2 ? 0.45 + 0.55 * Math.sin(elapsed * 4.5 + idx * 1.4) : 0.6;
    ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * pulse})`;
    ctx.beginPath();
    ctx.arc(n.x, n.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(212,212,216,0.85)';
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(n.label, n.x, n.y - 16);
  });

  // Animated vertical scan sweep over schematic
  const sweepX = sx + 24 + ((elapsed * 180) % (sw - 48));
  if (scanActive > 0.1) {
    const sweepGrad = ctx.createLinearGradient(sweepX - 50, 0, sweepX + 10, 0);
    sweepGrad.addColorStop(0, 'rgba(147,197,253,0)');
    sweepGrad.addColorStop(1, `rgba(147,197,253,${0.26 * scanActive})`);
    ctx.fillStyle = sweepGrad;
    ctx.fillRect(Math.max(sx, sweepX - 50), sy, 60, sh);

    ctx.strokeStyle = `rgba(219,234,254,${0.85 * scanActive})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sweepX, sy);
    ctx.lineTo(sweepX, sy + sh);
    ctx.stroke();
  }

  ctx.fillStyle = '#71717a';
  ctx.font = '400 14px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('SIMULATED DIAGNOSTIC SCHEMATIC', sx + 20, sy + sh - 18);

  // Right subsystem module check list (strictly factual module names, zero fake numbers)
  const mx = 656;
  const mw = w - mx - 34;
  const modules = [
    'Engine Control Module',
    'Fuel Injection Circuit',
    'Ignition & Spark Timing',
    'Emissions & O2 Sensors',
    'Transmission Control',
  ];
  modules.forEach((name, idx) => {
    const ry = sy + idx * 63;
    const isCurrent = Math.floor(elapsed * 0.9) % modules.length === idx && scanActive > 0.2;
    ctx.fillStyle = isCurrent ? 'rgba(255,255,255,0.12)' : 'rgba(17,19,24,0.85)';
    ctx.fillRect(mx, ry, mw, 52);
    ctx.strokeStyle = isCurrent ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.1)';
    ctx.strokeRect(mx, ry, mw, 52);

    ctx.fillStyle = '#f4f4f5';
    ctx.font = '500 16px "DM Sans", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(name, mx + 18, ry + 32);

    ctx.fillStyle = isCurrent ? '#dbeafe' : '#a1a1aa';
    ctx.font = '400 13px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(isCurrent ? 'CHECKING' : 'SCANNED', mx + mw - 18, ry + 31);
  });

  // Bottom live sensor waveform chart
  const gx = 34;
  const gy = 434;
  const gw = w - 68;
  const gh = h - gy - 32;
  ctx.fillStyle = 'rgba(17,19,24,0.85)';
  ctx.fillRect(gx, gy, gw, gh);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.strokeRect(gx, gy, gw, gh);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '400 14px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('LIVE SENSOR WAVEFORM TRACE', gx + 20, gy + 28);

  // Waveform lines
  const midY = gy + gh * 0.62;
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(gx + 16, midY);
  ctx.lineTo(gx + gw - 16, midY);
  ctx.stroke();

  const drawWave = (color: string, amp: number, freq: number, speed: number, phase: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const t = i / 120;
      const px = gx + 18 + t * (gw - 36);
      const wave =
        Math.sin(t * freq + elapsed * speed + phase) * amp +
        Math.sin(t * freq * 2.2 - elapsed * speed * 0.6) * (amp * 0.25);
      const py = midY + wave;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  };

  drawWave('rgba(244,244,245,0.9)', 28 * (0.45 + 0.55 * scanActive), 18, 2.8, 0);
  drawWave('rgba(147,197,253,0.72)', 18 * (0.45 + 0.55 * scanActive), 26, 3.6, 1.4);
}

export function createDiagnosticScannerModel(
  isSoftwareGl: boolean,
  maxAniso = 4
): DiagnosticScannerRig {
  const group = new THREE.Group();
  group.name = 'automotive-diagnostic-scanner';

  const brushedTex = createBrushedMetalTexture(maxAniso);

  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 1024;
  screenCanvas.height = 640;
  const screenCtx = screenCanvas.getContext('2d')!;
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = maxAniso;
  drawScannerInterface(screenCtx, screenCanvas.width, screenCanvas.height, 0, 1);
  screenTex.needsUpdate = true;

  // Materials
  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x131417,
    roughness: 0.86,
    metalness: 0.04,
  });
  const alumBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x262930,
    map: brushedTex,
    roughness: 0.34,
    metalness: 0.88,
    anisotropy: 0.6,
  });
  const trimSilverMat = new THREE.MeshStandardMaterial({
    color: 0xcbd1d8,
    roughness: 0.24,
    metalness: 0.94,
  });
  const screenMat = new THREE.MeshPhysicalMaterial({
    map: screenTex,
    emissive: 0xffffff,
    emissiveMap: screenTex,
    emissiveIntensity: 0.78,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });
  const bezelGlassMat = new THREE.MeshStandardMaterial({
    color: 0x090a0d,
    roughness: 0.14,
    metalness: 0.2,
  });

  // Tablet inner pivot centered nicely
  const tablet = new THREE.Group();
  tablet.position.y = 1.24;
  group.add(tablet);

  // 1. Main ruggedized chassis core
  const bodyW = 3.16;
  const bodyH = 2.08;
  const bodyShape = createRoundedRectShape(bodyW, bodyH, 0.18);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.19,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 4,
  });
  bodyGeo.translate(0, 0, -0.095);
  const bodyMesh = new THREE.Mesh(bodyGeo, alumBodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  tablet.add(bodyMesh);

  // 2. Dark bezel surround on front face
  const bezelShape = createRoundedRectShape(2.96, 1.88, 0.11);
  const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
    depth: 0.025,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelGlassMat);
  bezelMesh.position.z = 0.118;
  tablet.add(bezelMesh);

  // 3. Recessed diagnostic touchscreen display
  const screenGeo = new THREE.PlaneGeometry(2.68, 1.66);
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.z = 0.156;
  tablet.add(screenMesh);

  // Thin chamfered metallic accent border around display
  const frameTopBotGeo = new THREE.BoxGeometry(2.72, 0.014, 0.01);
  [-0.84, 0.84].forEach((fy) => {
    const bar = new THREE.Mesh(frameTopBotGeo, trimSilverMat);
    bar.position.set(0, fy, 0.154);
    tablet.add(bar);
  });
  const frameSideGeo = new THREE.BoxGeometry(0.014, 1.69, 0.01);
  [-1.35, 1.35].forEach((fx) => {
    const bar = new THREE.Mesh(frameSideGeo, trimSilverMat);
    bar.position.set(fx, 0, 0.154);
    tablet.add(bar);
  });

  // 4. Four ruggedized elastomer shock-absorbing corner bumpers
  const cornerOffsets: [number, number, number][] = [
    [-1.48, 0.94, 0],
    [1.48, 0.94, Math.PI / 2],
    [1.48, -0.94, Math.PI],
    [-1.48, -0.94, -Math.PI / 2],
  ];
  const bumperArmH = new THREE.BoxGeometry(0.48, 0.16, 0.31);
  const bumperArmV = new THREE.BoxGeometry(0.16, 0.48, 0.31);
  const bumperCornerCap = new THREE.CylinderGeometry(0.16, 0.16, 0.31, 20).rotateX(Math.PI / 2);

  cornerOffsets.forEach(([cx, cy]) => {
    const sx = Math.sign(cx);
    const sy = Math.sign(cy);
    const bGroup = new THREE.Group();
    bGroup.position.set(cx, cy, 0);

    const cap = new THREE.Mesh(bumperCornerCap, rubberMat);
    cap.position.set(sx * 0.05, sy * 0.05, 0);
    cap.castShadow = true;
    bGroup.add(cap);

    const armH = new THREE.Mesh(bumperArmH, rubberMat);
    armH.position.set(-sx * 0.14, sy * 0.13, 0);
    armH.castShadow = true;
    bGroup.add(armH);

    const armV = new THREE.Mesh(bumperArmV, rubberMat);
    armV.position.set(sx * 0.13, -sy * 0.14, 0);
    armV.castShadow = true;
    bGroup.add(armV);

    // Corner hex screw recess
    const screw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.02, 6).rotateX(Math.PI / 2),
      trimSilverMat
    );
    screw.position.set(sx * 0.04, sy * 0.04, 0.158);
    bGroup.add(screw);

    tablet.add(bGroup);
  });

  // 5. Knurled elastomer side grip ribs (left & right flanks)
  const ribGeo = new THREE.BoxGeometry(0.06, 0.055, 0.24);
  const ribCount = 12;
  const sideRibs = new THREE.InstancedMesh(ribGeo, rubberMat, ribCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 6; i++) {
    dummy.position.set(-1.62, -0.35 + i * 0.14, 0);
    dummy.updateMatrix();
    sideRibs.setMatrixAt(i, dummy.matrix);

    dummy.position.set(1.62, -0.35 + i * 0.14, 0);
    dummy.updateMatrix();
    sideRibs.setMatrixAt(i + 6, dummy.matrix);
  }
  sideRibs.instanceMatrix.needsUpdate = true;
  sideRibs.computeBoundingSphere();
  tablet.add(sideRibs);

  // 6. Top industrial diagnostic interface / OBD / VCI connector bridge
  const topModule = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 0.13, 0.27),
    rubberMat
  );
  topModule.position.set(0, 1.07, 0);
  topModule.castShadow = true;
  tablet.add(topModule);

  const vciSocket = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.09, 0.18),
    trimSilverMat
  );
  vciSocket.position.set(-0.32, 1.13, 0);
  tablet.add(vciSocket);

  const vciPins = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.04, 0.11),
    bezelGlassMat
  );
  vciPins.position.set(-0.32, 1.165, 0);
  tablet.add(vciPins);

  const powerBtn = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.055, 0.09),
    trimSilverMat
  );
  powerBtn.position.set(0.46, 1.135, 0);
  tablet.add(powerBtn);

  // Subtle bottom control keys (physical tactile bar on lower chin)
  [-0.36, 0, 0.36].forEach((bx) => {
    const key = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.055, 0.03),
      alumBodyMat
    );
    key.position.set(bx, -0.96, 0.142);
    tablet.add(key);
  });

  // 7. Rear hardware architecture (camera optics, cooling vents, articulated kickstand)
  const rearGripLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 1.44, 0.04),
    rubberMat
  );
  rearGripLeft.position.set(-1.12, 0, -0.135);
  tablet.add(rearGripLeft);

  const rearGripRight = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 1.44, 0.04),
    rubberMat
  );
  rearGripRight.position.set(1.12, 0, -0.135);
  tablet.add(rearGripRight);

  // Recessed rear camera lens ring
  const camRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.125, 0.025, 14, 32),
    trimSilverMat
  );
  camRing.position.set(0, 0.56, -0.145);
  tablet.add(camRing);

  const camLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.02, 24).rotateX(Math.PI / 2),
    new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.05,
      metalness: 0.3,
      clearcoat: 1.0,
    })
  );
  camLens.position.set(0, 0.56, -0.142);
  tablet.add(camLens);

  // Rear heat dissipation vent slots
  const ventGeo = new THREE.BoxGeometry(0.92, 0.026, 0.025);
  const rearVents = new THREE.InstancedMesh(ventGeo, bezelGlassMat, 6);
  for (let i = 0; i < 6; i++) {
    dummy.position.set(0, 0.24 - i * 0.06, -0.135);
    dummy.updateMatrix();
    rearVents.setMatrixAt(i, dummy.matrix);
  }
  rearVents.instanceMatrix.needsUpdate = true;
  rearVents.computeBoundingSphere();
  tablet.add(rearVents);

  // Articulated aluminum rear kickstand (hinged cleanly near mid-rear)
  const kickstandPivot = new THREE.Group();
  kickstandPivot.position.set(0, -0.22, -0.135);
  tablet.add(kickstandPivot);

  const standFrameShape = createRoundedRectShape(1.56, 0.72, 0.06);
  const standGeo = new THREE.ExtrudeGeometry(standFrameShape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  standGeo.translate(0, -0.36, -0.02);
  const standMesh = new THREE.Mesh(standGeo, trimSilverMat);
  standMesh.castShadow = true;
  kickstandPivot.add(standMesh);

  let lastScreenUpdate = -1;

  function update(elapsed: number, scanActive: number, kickstandOpen: number) {
    // Open kickstand smoothly away from backplate
    kickstandPivot.rotation.x = -kickstandOpen * 0.58;

    // Gentle tablet hover poise (subtle weightless feel)
    tablet.position.y = 1.24 + Math.sin(elapsed * 1.4) * 0.025;

    // Redraw diagnostic UI canvas smoothly at steady cadence
    if (elapsed - lastScreenUpdate > (isSoftwareGl ? 0.35 : 0.09)) {
      lastScreenUpdate = elapsed;
      drawScannerInterface(screenCtx, screenCanvas.width, screenCanvas.height, elapsed, scanActive);
      screenTex.needsUpdate = true;
    }
  }

  function dispose() {
    brushedTex.dispose();
    screenTex.dispose();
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
