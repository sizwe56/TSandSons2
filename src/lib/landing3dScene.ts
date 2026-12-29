import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type FinishMode = 'steel' | 'brass' | 'obsidian';

export interface Landing3DController {
  setFinish: (mode: FinishMode) => void;
  setAutoSpin: (enabled: boolean) => void;
  resetView: () => void;
  triggerExit: () => void;
  dispose: () => void;
}

export interface Landing3DOptions {
  container: HTMLElement;
  initialFinish?: FinishMode;
  onIntroComplete?: () => void;
  onLogoClick?: () => void;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createBrushedMetalMaps(): {
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;
  rctx.fillStyle = '#5a5a5a';
  rctx.fillRect(0, 0, size, size);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 2400; i++) {
    const y = rand() * size;
    const alpha = 0.03 + rand() * 0.08;
    const bright = rand() > 0.5 ? 210 : 40;
    rctx.fillStyle = `rgba(${bright},${bright},${bright},${alpha})`;
    rctx.fillRect(0, y, size, 1 + rand() * 1.5);

    const bBright = rand() > 0.5 ? 190 : 75;
    bctx.fillStyle = `rgba(${bBright},${bBright},${bBright},${alpha * 0.9})`;
    bctx.fillRect(0, y, size, 1 + rand());
  }

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  return { roughnessMap, bumpMap };
}

function createEmblemFaceTextures(maxAnisotropy: number): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  metalnessMap: THREE.CanvasTexture;
  redraw: () => void;
} {
  const width = 1024;
  const height = 768;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bctx = bumpCanvas.getContext('2d')!;

  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = width;
  metalCanvas.height = height;
  const mctx = metalCanvas.getContext('2d')!;

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;

  const metalnessMap = new THREE.CanvasTexture(metalCanvas);
  metalnessMap.anisotropy = maxAnisotropy;

  const redraw = () => {
    // Matte dark forged steel background plaque
    const bgGrad = cctx.createRadialGradient(
      width * 0.5,
      height * 0.42,
      40,
      width * 0.5,
      height * 0.5,
      width * 0.65,
    );
    bgGrad.addColorStop(0, '#1e242e');
    bgGrad.addColorStop(0.65, '#10141a');
    bgGrad.addColorStop(1, '#080a0d');
    cctx.fillStyle = bgGrad;
    cctx.fillRect(0, 0, width, height);

    // Subtle horizontal brushed plate lines
    let seed = 4242;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 900; i++) {
      const y = rand() * height;
      cctx.fillStyle = `rgba(255,255,255,${0.008 + rand() * 0.015})`;
      cctx.fillRect(0, y, width, 1);
    }

    // Subtle inner recessed hairline border
    cctx.strokeStyle = 'rgba(203, 213, 225, 0.22)';
    cctx.lineWidth = 4;
    cctx.strokeRect(36, 36, width - 72, height - 72);

    // Base bump & metal maps
    bctx.fillStyle = '#383838';
    bctx.fillRect(0, 0, width, height);
    mctx.fillStyle = '#505050';
    mctx.fillRect(0, 0, width, height);

    // Shared typographic drawing helper matching Logo.tsx
    const drawTypography = (
      ctx: CanvasRenderingContext2D,
      fill: string | CanvasGradient,
      strokeColor?: string,
    ) => {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = fill;

      // 1. "PLUMB"
      ctx.font = '800 208px "Outfit", "Arial Black", system-ui, sans-serif';
      ctx.fillText('PLUMB', width * 0.5, height * 0.34);
      if (strokeColor) {
        ctx.lineWidth = 3;
        ctx.strokeStyle = strokeColor;
        ctx.strokeText('PLUMB', width * 0.5, height * 0.34);
      }

      // 2. Wing lines + "TS &"
      const midY = height * 0.565;
      ctx.fillRect(width * 0.145, midY - 6, width * 0.175, 12);
      ctx.fillRect(width * 0.68, midY - 6, width * 0.175, 12);

      ctx.font = '800 104px "Outfit", "Arial Black", system-ui, sans-serif';
      ctx.fillText('TS &', width * 0.5, midY + 4);

      // 3. "SONS" with wide tracking
      const letters = ['S', 'O', 'N', 'S'];
      ctx.font = '800 124px "Outfit", "Arial Black", system-ui, sans-serif';
      const spacing = 128;
      const startX = width * 0.5 - ((letters.length - 1) * spacing) / 2;
      letters.forEach((ch, idx) => {
        ctx.fillText(ch, startX + idx * spacing, height * 0.77);
      });
    };

    // Brushed chrome metallic gradient for raised emblem lettering
    const textGrad = cctx.createLinearGradient(0, height * 0.18, 0, height * 0.86);
    textGrad.addColorStop(0, '#ffffff');
    textGrad.addColorStop(0.28, '#e2e8f0');
    textGrad.addColorStop(0.55, '#cbd5e1');
    textGrad.addColorStop(0.8, '#f8fafc');
    textGrad.addColorStop(1, '#94a3b8');

    // Slight dark bevel drop shadow beneath raised lettering
    cctx.save();
    cctx.translate(0, 8);
    drawTypography(cctx, 'rgba(0,0,0,0.65)');
    cctx.restore();

    // Crisp crimson micro accent rule at top and bottom inside frame
    cctx.fillStyle = '#dc2626';
    cctx.fillRect(width * 0.36, 56, width * 0.28, 6);
    cctx.fillRect(width * 0.36, height - 62, width * 0.28, 6);

    // Main raised metallic lettering
    drawTypography(cctx, textGrad, 'rgba(255,255,255,0.22)');

    // Bump map white for raised embossing
    drawTypography(bctx, '#ffffff');
    bctx.fillStyle = '#c0c0c0';
    bctx.fillRect(width * 0.36, 56, width * 0.28, 6);
    bctx.fillRect(width * 0.36, height - 62, width * 0.28, 6);

    // High metalness on lettering, moderate on plaque background
    drawTypography(mctx, '#f5f5f5');

    colorMap.needsUpdate = true;
    bumpMap.needsUpdate = true;
    metalnessMap.needsUpdate = true;
  };

  redraw();

  return { colorMap, bumpMap, metalnessMap, redraw };
}

function createParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.28, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.6, 'rgba(226,232,240,0.5)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloorGlowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    8,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(0, 'rgba(220, 38, 38, 0.22)');
  grad.addColorStop(0.35, 'rgba(148, 163, 184, 0.08)');
  grad.addColorStop(0.7, 'rgba(15, 23, 42, 0.02)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPlumbLogoScene(
  options: Landing3DOptions,
): Landing3DController {
  const {
    container,
    initialFinish,
    onIntroComplete,
    onLogoClick,
    onContextLost,
    onContextRestored,
  } = options;

  const isSoftwareGl = detectSoftwareWebGL();
  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);

  // Renderer setup
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.setClearColor(0x000000, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
  );
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(width, height);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';
  renderer.domElement.style.cursor = 'grab';
  container.appendChild(renderer.domElement);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // Scene & pure black atmospheric fog
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  scene.fog = new THREE.FogExp2(0x000000, 0.042);

  // Camera
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
  const computeBaseDistance = (aspect: number) => {
    if (aspect < 0.75) return 11.4;
    if (aspect < 1.15) return 9.6;
    return 7.8;
  };
  let targetZoom = computeBaseDistance(width / height);
  let currentZoom = targetZoom + 3.8;
  camera.position.set(0, 0.2, currentZoom);

  // Studio environment reflections (PMREM + RoomEnvironment)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.85;
  roomEnv.dispose();
  pmremGenerator.dispose();

  // Track disposables
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // Procedural brushed metal textures
  const { roughnessMap, bumpMap } = createBrushedMetalMaps();
  trackTex(roughnessMap);
  trackTex(bumpMap);

  // Physically-based material palette
  const pipeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#94a3b8'),
      metalness: 0.94,
      roughness: 0.26,
      roughnessMap,
      bumpMap,
      bumpScale: 0.008,
      clearcoat: 0.22,
      clearcoatRoughness: 0.35,
    }),
  );

  const fittingMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#d4a34a'),
      metalness: 0.94,
      roughness: 0.22,
      roughnessMap,
      bumpMap,
      bumpScale: 0.006,
      clearcoat: 0.35,
      clearcoatRoughness: 0.2,
    }),
  );

  const gasketMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#dc2626'),
      emissive: new THREE.Color('#450a0a'),
      emissiveIntensity: 0.45,
      metalness: 0.25,
      roughness: 0.42,
    }),
  );

  const boltMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#e2e8f0'),
      metalness: 0.95,
      roughness: 0.2,
    }),
  );

  const plaqueRimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1f2937'),
      metalness: 0.8,
      roughness: 0.42,
    }),
  );

  const faceMaps = createEmblemFaceTextures(maxAniso);
  trackTex(faceMaps.colorMap);
  trackTex(faceMaps.bumpMap);
  trackTex(faceMaps.metalnessMap);

  const faceMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: faceMaps.colorMap,
      bumpMap: faceMaps.bumpMap,
      bumpScale: 0.024,
      metalnessMap: faceMaps.metalnessMap,
      metalness: 0.85,
      roughness: 0.34,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  // ==================== BUILD 3D PLUMB TS & SONS LOGO ====================
  const logoRoot = new THREE.Group();
  scene.add(logoRoot);

  const halfW = 2.08;
  const topY = 1.24;
  const botY = -1.24;
  const pipeRadius = 0.13;
  const cornerR = 0.34;
  const fittingR = 0.178;

  // --- A. Straight Horizontal & Vertical Pipes ---
  const hPipeLen = halfW * 2 - cornerR * 2;
  const hPipeGeo = trackGeo(
    new THREE.CylinderGeometry(pipeRadius, pipeRadius, hPipeLen, 28),
  );
  hPipeGeo.rotateZ(Math.PI / 2);

  const topPipe = new THREE.Mesh(hPipeGeo, pipeMat);
  topPipe.position.set(0, topY, 0);
  topPipe.castShadow = true;
  topPipe.receiveShadow = true;
  logoRoot.add(topPipe);

  const botPipe = new THREE.Mesh(hPipeGeo, pipeMat);
  botPipe.position.set(0, botY, 0);
  botPipe.castShadow = true;
  botPipe.receiveShadow = true;
  logoRoot.add(botPipe);

  const vPipeLen = topY - botY - cornerR * 2;
  const vPipeGeo = trackGeo(
    new THREE.CylinderGeometry(pipeRadius, pipeRadius, vPipeLen, 28),
  );

  const leftPipe = new THREE.Mesh(vPipeGeo, pipeMat);
  leftPipe.position.set(-halfW, 0, 0);
  leftPipe.castShadow = true;
  leftPipe.receiveShadow = true;
  logoRoot.add(leftPipe);

  const rightPipe = new THREE.Mesh(vPipeGeo, pipeMat);
  rightPipe.position.set(halfW, 0, 0);
  rightPipe.castShadow = true;
  rightPipe.receiveShadow = true;
  logoRoot.add(rightPipe);

  // --- B. Four 90° Curved Elbow Joints (TubeGeometry) ---
  const addElbow = (cx: number, cy: number, sx: number, sy: number) => {
    const start = new THREE.Vector3(cx - sx * cornerR, cy, 0);
    const ctrl = new THREE.Vector3(cx, cy, 0);
    const end = new THREE.Vector3(cx, cy - sy * cornerR, 0);
    const curve = new THREE.QuadraticBezierCurve3(start, ctrl, end);
    const tubeGeo = trackGeo(
      new THREE.TubeGeometry(curve, 18, pipeRadius * 1.03, 24, false),
    );
    const elbowMesh = new THREE.Mesh(tubeGeo, pipeMat);
    elbowMesh.castShadow = true;
    logoRoot.add(elbowMesh);

    const collarGeo = trackGeo(
      new THREE.CylinderGeometry(fittingR, fittingR, 0.14, 24),
    );
    const collarH = new THREE.Mesh(collarGeo, fittingMat);
    collarH.rotation.z = Math.PI / 2;
    collarH.position.set(cx - sx * cornerR, cy, 0);
    logoRoot.add(collarH);

    const collarV = new THREE.Mesh(collarGeo, fittingMat);
    collarV.position.set(cx, cy - sy * cornerR, 0);
    logoRoot.add(collarV);

    const ringGeo = trackGeo(
      new THREE.TorusGeometry(fittingR * 0.99, 0.022, 12, 24),
    );
    const ringH = new THREE.Mesh(ringGeo, gasketMat);
    ringH.rotation.y = Math.PI / 2;
    ringH.position.set(cx - sx * (cornerR + 0.08), cy, 0);
    logoRoot.add(ringH);
  };

  addElbow(-halfW, topY, -1, 1);
  addElbow(halfW, topY, 1, 1);
  addElbow(-halfW, botY, -1, -1);
  addElbow(halfW, botY, 1, -1);

  // --- C. Pipe Joint Collars / Couplings ---
  const midCollarGeo = trackGeo(
    new THREE.CylinderGeometry(fittingR * 1.06, fittingR * 1.06, 0.16, 24),
  );
  const midGasketGeo = trackGeo(
    new THREE.TorusGeometry(fittingR * 1.06, 0.024, 12, 24),
  );

  [-1.06, 1.06].forEach((x) => {
    [topY, botY].forEach((y) => {
      const collar = new THREE.Mesh(midCollarGeo, fittingMat);
      collar.rotation.z = Math.PI / 2;
      collar.position.set(x, y, 0);
      collar.castShadow = true;
      logoRoot.add(collar);

      const g = new THREE.Mesh(midGasketGeo, gasketMat);
      g.rotation.y = Math.PI / 2;
      g.position.set(x, y, 0);
      logoRoot.add(g);
    });
  });

  [-halfW, halfW].forEach((x) => {
    const collar = new THREE.Mesh(midCollarGeo, fittingMat);
    collar.position.set(x, 0, 0);
    collar.castShadow = true;
    logoRoot.add(collar);

    const g = new THREE.Mesh(midGasketGeo, gasketMat);
    g.rotation.x = Math.PI / 2;
    g.position.set(x, 0, 0);
    logoRoot.add(g);
  });

  // --- D. Top T-Junction Manifold & Bottom U-Bend Coupling ---
  const tJunctionGeo = trackGeo(
    new THREE.CylinderGeometry(fittingR * 1.28, fittingR * 1.28, 0.72, 28),
  );
  tJunctionGeo.rotateZ(Math.PI / 2);
  const tJunction = new THREE.Mesh(tJunctionGeo, fittingMat);
  tJunction.position.set(0, topY, 0);
  tJunction.castShadow = true;
  logoRoot.add(tJunction);

  const tBandGeo = trackGeo(
    new THREE.TorusGeometry(fittingR * 1.32, 0.028, 12, 28),
  );
  [-0.3, 0.3].forEach((dx) => {
    const b = new THREE.Mesh(tBandGeo, gasketMat);
    b.rotation.y = Math.PI / 2;
    b.position.set(dx, topY, 0);
    logoRoot.add(b);
  });

  const botJunction = new THREE.Mesh(tJunctionGeo, fittingMat);
  botJunction.position.set(0, botY, 0);
  botJunction.castShadow = true;
  logoRoot.add(botJunction);

  const uCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.32, botY - 0.02, 0.19),
    new THREE.Vector3(0, botY - 0.18, 0.22),
    new THREE.Vector3(0.32, botY - 0.02, 0.19),
  );
  const uBendGeo = trackGeo(
    new THREE.TubeGeometry(uCurve, 18, 0.042, 12, false),
  );
  const uBendFront = new THREE.Mesh(uBendGeo, gasketMat);
  logoRoot.add(uBendFront);
  const uBendBack = new THREE.Mesh(uBendGeo, gasketMat);
  uBendBack.rotation.y = Math.PI;
  logoRoot.add(uBendBack);

  // --- E. The Top Industrial Tap Assembly (animated handle group) ---
  const tapGroup = new THREE.Group();
  tapGroup.position.set(0, topY + fittingR * 1.15, 0);
  logoRoot.add(tapGroup);

  const spoutBaseGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.24, 0.0),
        new THREE.Vector2(0.24, 0.12),
        new THREE.Vector2(0.18, 0.22),
        new THREE.Vector2(0.21, 0.3),
        new THREE.Vector2(0.28, 0.34),
        new THREE.Vector2(0.28, 0.4),
        new THREE.Vector2(0.0, 0.4),
      ],
      28,
    ),
  );
  const spoutBase = new THREE.Mesh(spoutBaseGeo, fittingMat);
  spoutBase.castShadow = true;
  tapGroup.add(spoutBase);

  const glandNutGeo = trackGeo(new THREE.CylinderGeometry(0.26, 0.26, 0.18, 6));
  const glandNut = new THREE.Mesh(glandNutGeo, pipeMat);
  glandNut.position.y = 0.49;
  glandNut.castShadow = true;
  tapGroup.add(glandNut);

  const valveRingGeo = trackGeo(new THREE.TorusGeometry(0.18, 0.03, 14, 28));
  const valveRing = new THREE.Mesh(valveRingGeo, gasketMat);
  valveRing.rotation.x = Math.PI / 2;
  valveRing.position.y = 0.59;
  tapGroup.add(valveRing);

  const handleGroup = new THREE.Group();
  handleGroup.position.y = 0.6;
  tapGroup.add(handleGroup);

  const spindleGeo = trackGeo(new THREE.CylinderGeometry(0.09, 0.11, 0.36, 20));
  const spindle = new THREE.Mesh(spindleGeo, pipeMat);
  spindle.position.y = 0.18;
  handleGroup.add(spindle);

  const hubGeo = trackGeo(new THREE.SphereGeometry(0.145, 22, 16));
  const hub = new THREE.Mesh(hubGeo, fittingMat);
  hub.position.y = 0.36;
  handleGroup.add(hub);

  const barGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.068, 1.18, 22));
  barGeo.rotateZ(Math.PI / 2);
  const tBar = new THREE.Mesh(barGeo, fittingMat);
  tBar.position.y = 0.36;
  tBar.castShadow = true;
  handleGroup.add(tBar);

  const capGeo = trackGeo(new THREE.SphereGeometry(0.095, 18, 14));
  [-0.6, 0.6].forEach((x) => {
    const cap = new THREE.Mesh(capGeo, gasketMat);
    cap.position.set(x, 0.36, 0);
    handleGroup.add(cap);
  });

  // --- F. Instanced Flange Bolts ---
  const boltGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.07, 6));
  boltGeo.rotateX(Math.PI / 2);
  const boltPositions: Array<[number, number, number]> = [];
  [-0.22, 0.22].forEach((dx) => {
    [topY + 0.14, topY - 0.14, botY + 0.14, botY - 0.14].forEach((dy) => {
      boltPositions.push([dx, dy, 0.22]);
      boltPositions.push([dx, dy, -0.22]);
    });
  });
  [-halfW, halfW].forEach((cx) => {
    [-0.1, 0.1].forEach((dy) => {
      boltPositions.push([cx, dy, 0.18]);
      boltPositions.push([cx, dy, -0.18]);
    });
  });
  const boltMesh = new THREE.InstancedMesh(
    boltGeo,
    boltMat,
    boltPositions.length,
  );
  const dummy = new THREE.Object3D();
  boltPositions.forEach(([bx, by, bz], idx) => {
    dummy.position.set(bx, by, bz);
    dummy.rotation.set(0, 0, idx * 0.4);
    dummy.updateMatrix();
    boltMesh.setMatrixAt(idx, dummy.matrix);
  });
  boltMesh.instanceMatrix.needsUpdate = true;
  boltMesh.computeBoundingSphere();
  logoRoot.add(boltMesh);

  // --- G. Recessed Inner Emblem Plaque with Raised Metallic Typography ---
  const plaqueW = halfW * 2 - pipeRadius * 2.15;
  const plaqueH = topY - botY - pipeRadius * 2.15;
  const plaqueShape = new THREE.Shape();
  const pw = plaqueW / 2;
  const ph = plaqueH / 2;
  const pr = 0.14;
  plaqueShape.moveTo(-pw + pr, -ph);
  plaqueShape.lineTo(pw - pr, -ph);
  plaqueShape.quadraticCurveTo(pw, -ph, pw, -ph + pr);
  plaqueShape.lineTo(pw, ph - pr);
  plaqueShape.quadraticCurveTo(pw, ph, pw - pr, ph);
  plaqueShape.lineTo(-pw + pr, ph);
  plaqueShape.quadraticCurveTo(-pw, ph, -pw, ph - pr);
  plaqueShape.lineTo(-pw, -ph + pr);
  plaqueShape.quadraticCurveTo(-pw, -ph, -pw + pr, -ph);

  const plaqueGeo = trackGeo(
    new THREE.ExtrudeGeometry(plaqueShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 3,
    }),
  );
  plaqueGeo.center();
  const plaqueMesh = new THREE.Mesh(plaqueGeo, plaqueRimMat);
  plaqueMesh.receiveShadow = true;
  logoRoot.add(plaqueMesh);

  const faceGeo = trackGeo(
    new THREE.PlaneGeometry(plaqueW * 0.96, plaqueH * 0.94),
  );
  const frontFace = new THREE.Mesh(faceGeo, faceMat);
  frontFace.position.z = 0.082;
  logoRoot.add(frontFace);

  const backFace = new THREE.Mesh(faceGeo, faceMat);
  backFace.position.z = -0.082;
  backFace.rotation.y = Math.PI;
  logoRoot.add(backFace);

  logoRoot.position.y = -0.18;

  // --- H. Subtle Ground Contact Shadow & Red Studio Halo beneath Logo ---
  const floorTex = trackTex(createFloorGlowTexture());
  const floorGeo = trackGeo(new THREE.PlaneGeometry(9.5, 9.5));
  const floorMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: floorTex,
      transparent: true,
      depthWrite: false,
      opacity: 0,
    }),
  );
  const floorDisc = new THREE.Mesh(floorGeo, floorMat);
  floorDisc.rotation.x = -Math.PI / 2;
  floorDisc.position.y = -2.28;
  scene.add(floorDisc);

  // --- I. Bright Ambient Animated Dots ---
  const particleCount = 180;
  const particlePositions = new Float32Array(particleCount * 3);
  const particleSpeeds = new Float32Array(particleCount);
  for (let i = 0; i < particleCount; i++) {
    const r = 2.0 + Math.random() * 5.8;
    const angle = Math.random() * Math.PI * 2;
    particlePositions[i * 3] = Math.cos(angle) * r;
    particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 6.4;
    particlePositions[i * 3 + 2] = Math.sin(angle) * r - 0.4;
    particleSpeeds[i] = 0.1 + Math.random() * 0.24;
  }
  const particleGeo = trackGeo(new THREE.BufferGeometry());
  particleGeo.setAttribute(
    'position',
    new THREE.BufferAttribute(particlePositions, 3),
  );
  const particleTex = trackTex(createParticleTexture());
  const particleMat = trackMat(
    new THREE.PointsMaterial({
      map: particleTex,
      color: new THREE.Color('#ffffff'),
      size: 0.22,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    }),
  );
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // ==================== LIGHTING RIG ====================
  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1c1917, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff1dc, 0);
  keyLight.position.set(4.5, 5.5, 6.2);
  keyLight.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    const d = 4.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x93c5fd, 0);
  rimLight.position.set(-5.2, 3.2, -4.5);
  scene.add(rimLight);

  const redAccentLight = new THREE.PointLight(0xef4444, 0, 14, 1.6);
  redAccentLight.position.set(0, -1.8, 3.4);
  scene.add(redAccentLight);

  const topGlintLight = new THREE.PointLight(0xfef3c7, 0, 10, 1.8);
  topGlintLight.position.set(2.8, 3.4, 2.8);
  scene.add(topGlintLight);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // ==================== INTERACTION STATE ====================
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let isDragging = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let dragDistance = 0;
  let isHoveringLogo = false;
  let lastHoverCheck = 0;
  let userRotY = -0.34;
  let userRotX = 0.08;
  let targetRotY = 0;
  let targetRotX = 0.02;
  let pointerParallaxX = 0;
  let pointerParallaxY = 0;
  let autoSpin = true;
  let exiting = false;
  let introCompleteFired = false;

  const hitsLogo = (clientX: number, clientY: number): boolean => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    return raycaster.intersectObject(logoRoot, true).length > 0;
  };

  const onPointerDown = (e: PointerEvent) => {
    isDragging = true;
    dragDistance = 0;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    renderer.domElement.style.cursor = 'grabbing';
    renderer.domElement.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      pointerParallaxX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerParallaxY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    }
    if (!isDragging) {
      const now = performance.now();
      if (now - lastHoverCheck > 60) {
        lastHoverCheck = now;
        isHoveringLogo = hitsLogo(e.clientX, e.clientY);
        renderer.domElement.style.cursor = isHoveringLogo ? 'pointer' : 'grab';
      }
      return;
    }
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    dragDistance += Math.hypot(dx, dy);
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    targetRotY += dx * 0.008;
    targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.006, -0.75, 0.75);
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!isDragging) return;
    isDragging = false;
    if (renderer.domElement.hasPointerCapture(e.pointerId)) {
      renderer.domElement.releasePointerCapture(e.pointerId);
    }
    const clickedLogo = dragDistance < 8 && hitsLogo(e.clientX, e.clientY);
    renderer.domElement.style.cursor = clickedLogo || isHoveringLogo ? 'pointer' : 'grab';
    if (clickedLogo && !exiting) {
      onLogoClick?.();
    }
  };

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    const minZ = 4.6;
    const maxZ = 14.5;
    targetZoom = THREE.MathUtils.clamp(targetZoom + e.deltaY * 0.004, minZ, maxZ);
  };

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    onContextLost?.();
  };
  const handleContextRestored = () => {
    onContextRestored?.();
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
  renderer.domElement.addEventListener(
    'webglcontextrestored',
    handleContextRestored,
  );

  const onResize = () => {
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (!isDragging) {
      targetZoom = computeBaseDistance(w / h);
    }
  };
  const resizeObserver = new ResizeObserver(onResize);
  resizeObserver.observe(container);

  const applyFinish = (mode: FinishMode) => {
    if (mode === 'steel') {
      pipeMat.color.set('#94a3b8');
      pipeMat.roughness = 0.26;
      pipeMat.metalness = 0.94;
      fittingMat.color.set('#d4a34a');
      fittingMat.roughness = 0.22;
      fittingMat.metalness = 0.94;
      gasketMat.color.set('#dc2626');
    } else if (mode === 'brass') {
      pipeMat.color.set('#c9953e');
      pipeMat.roughness = 0.22;
      pipeMat.metalness = 0.95;
      fittingMat.color.set('#e2e8f0');
      fittingMat.roughness = 0.18;
      fittingMat.metalness = 0.96;
      gasketMat.color.set('#b91c1c');
    } else {
      pipeMat.color.set('#27272a');
      pipeMat.roughness = 0.32;
      pipeMat.metalness = 0.88;
      fittingMat.color.set('#9ca3af');
      fittingMat.roughness = 0.22;
      fittingMat.metalness = 0.95;
      gasketMat.color.set('#ef4444');
    }
  };

  if (initialFinish) {
    applyFinish(initialFinish);
  }

  // ==================== ANIMATION LOOP ====================
  let disposed = false;
  let frameId = 0;
  let prevTime = performance.now();
  const startTime = prevTime;

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (!disposed) {
        faceMaps.redraw();
      }
    });
  }

  function afterDraw(cb: () => void) {
    if (disposed) return;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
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
  }

  function tick() {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min((now - prevTime) / 1000, 0.08);
    prevTime = now;
    const elapsed = (now - startTime) / 1000;

    const rawReveal = THREE.MathUtils.clamp((elapsed - 0.12) / 1.35, 0, 1);
    const reveal = rawReveal * rawReveal * (3 - 2 * rawReveal);

    if (!introCompleteFired && elapsed > 1.25) {
      introCompleteFired = true;
      onIntroComplete?.();
    }

    hemiLight.intensity = 0.65 * reveal;
    keyLight.intensity = 2.85 * reveal;
    rimLight.intensity = 1.9 * reveal;
    redAccentLight.intensity = (2.1 + Math.sin(elapsed * 1.4) * 0.25) * reveal;
    topGlintLight.intensity = 1.6 * reveal;
    floorMat.opacity = 0.72 * reveal;
    particleMat.opacity = (0.9 + Math.sin(elapsed * 2.0) * 0.08) * reveal;

    keyLight.position.x = 4.2 + Math.sin(elapsed * 0.45) * 1.6;
    topGlintLight.position.x = Math.cos(elapsed * 0.55) * 2.8;

    handleGroup.rotation.y =
      (1 - reveal) * Math.PI * 0.65 + Math.sin(elapsed * 0.6) * 0.04;

    if (autoSpin && !isDragging && !exiting) {
      targetRotY += dt * 0.48;
    }

    const desiredZoom = exiting ? 2.2 : targetZoom;
    currentZoom = THREE.MathUtils.damp(
      currentZoom,
      desiredZoom,
      exiting ? 5.2 : 3.4,
      dt,
    );
    camera.position.z = currentZoom;
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      0.16 - pointerParallaxY * 0.18,
      2.6,
      dt,
    );
    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      pointerParallaxX * 0.28,
      2.6,
      dt,
    );
    camera.lookAt(0, -0.1, 0);

    const idleTiltY = isDragging ? 0 : Math.sin(elapsed * 0.55) * 0.08;
    const idleTiltX = isDragging ? 0 : Math.cos(elapsed * 0.4) * 0.035;
    userRotY = THREE.MathUtils.damp(
      userRotY,
      targetRotY + idleTiltY + (isDragging ? 0 : pointerParallaxX * 0.14),
      4.2,
      dt,
    );
    userRotX = THREE.MathUtils.damp(
      userRotX,
      targetRotX + idleTiltX + (isDragging ? 0 : pointerParallaxY * 0.08),
      4.2,
      dt,
    );

    logoRoot.rotation.y = userRotY;
    logoRoot.rotation.x = userRotX;
    logoRoot.position.y = -0.18 + Math.sin(elapsed * 1.1) * 0.08 * reveal;

    const posAttr = particleGeo.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    for (let i = 0; i < particleCount; i++) {
      arr[i * 3 + 1] += particleSpeeds[i] * dt;
      if (arr[i * 3 + 1] > 3.2) {
        arr[i * 3 + 1] = -3.2;
      }
    }
    posAttr.needsUpdate = true;
    particles.rotation.y = elapsed * 0.035;

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  if (isSoftwareGl) {
    tick();
  } else {
    frameId = requestAnimationFrame(tick);
  }

  return {
    setFinish: applyFinish,
    setAutoSpin: (enabled: boolean) => {
      autoSpin = enabled;
    },
    resetView: () => {
      targetRotY = 0;
      targetRotX = 0.02;
      targetZoom = computeBaseDistance(
        Math.max(container.clientWidth, 1) /
          Math.max(container.clientHeight, 1),
      );
    },
    triggerExit: () => {
      exiting = true;
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost,
      );
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        handleContextRestored,
      );

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
