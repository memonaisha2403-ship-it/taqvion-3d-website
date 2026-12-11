import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface HeroRoboticAiCanvasProps {
  crazyMode: boolean;
  className?: string;
}

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (!dbg) return false;
    const rendererStr = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Software|Mesa OffScreen/i.test(rendererStr);
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Procedural High-Craft PBR Textures (Zero external image requests)
// ---------------------------------------------------------------------------

function createCeramicTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (cCtx && bCtx && rCtx) {
    // Base matte-satin pearl ceramic
    cCtx.fillStyle = '#f5f5fa';
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#868686';
    bCtx.fillRect(0, 0, size, size);

    rCtx.fillStyle = '#363636'; // ~0.21 roughness for clearcoated ceramic
    rCtx.fillRect(0, 0, size, size);

    // Subtle micro-speckle ceramic finish
    for (let i = 0; i < 1600; i++) {
      const px = (i * 197) % size;
      const py = (i * 313) % size;
      const shade = 242 + (i % 10);
      cCtx.fillStyle = `rgb(${shade}, ${shade}, ${Math.min(255, shade + 4)})`;
      cCtx.fillRect(px, py, 2, 2);

      const rShade = 48 + (i % 18);
      rCtx.fillStyle = `rgb(${rShade}, ${rShade}, ${rShade})`;
      rCtx.fillRect(px, py, 2, 2);
    }

    // Precision CNC panel seam lines
    const drawSeam = (pts: Array<[number, number]>, width = 2.2) => {
      cCtx.strokeStyle = '#d4d3e0';
      cCtx.lineWidth = width;
      bCtx.strokeStyle = '#383838';
      bCtx.lineWidth = width + 1;
      rCtx.strokeStyle = '#9e9e9e';
      rCtx.lineWidth = width + 1;

      [cCtx, bCtx, rCtx].forEach((ctx) => {
        ctx.beginPath();
        pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
        ctx.stroke();
      });
    };

    drawSeam([
      [0, 128],
      [180, 128],
      [212, 160],
      [512, 160],
    ]);
    drawSeam([
      [0, 356],
      [310, 356],
      [344, 326],
      [512, 326],
    ]);
    drawSeam([
      [256, 0],
      [256, 512],
    ], 1.5);

    // Tiny recessed fastener rivets along seam corners
    const rivets: Array<[number, number]> = [
      [166, 114],
      [348, 174],
      [296, 342],
      [362, 340],
    ];
    rivets.forEach(([rx, ry]) => {
      cCtx.fillStyle = '#c8c6d8';
      cCtx.beginPath();
      cCtx.arc(rx, ry, 3.2, 0, Math.PI * 2);
      cCtx.fill();

      bCtx.fillStyle = '#303030';
      bCtx.beginPath();
      bCtx.arc(rx, ry, 3.6, 0, Math.PI * 2);
      bCtx.fill();
    });
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = Math.min(8, maxAnisotropy);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = Math.min(8, maxAnisotropy);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = Math.min(8, maxAnisotropy);

  return { map, bumpMap, roughnessMap };
}

function createCarbonWeaveTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 256;
  const cCan = document.createElement('canvas');
  const bCan = document.createElement('canvas');
  const rCan = document.createElement('canvas');
  [cCan, bCan, rCan].forEach((c) => {
    c.width = size;
    c.height = size;
  });

  const cCtx = cCan.getContext('2d');
  const bCtx = bCan.getContext('2d');
  const rCtx = rCan.getContext('2d');

  if (cCtx && bCtx && rCtx) {
    const cell = 8;
    for (let y = 0; y < size; y += cell) {
      for (let x = 0; x < size; x += cell) {
        const diag = ((x / cell) + (y / cell)) % 2 === 0;
        cCtx.fillStyle = diag ? '#171426' : '#25213d';
        cCtx.fillRect(x, y, cell, cell);

        bCtx.fillStyle = diag ? '#686868' : '#a2a2a2';
        bCtx.fillRect(x, y, cell, cell);

        rCtx.fillStyle = diag ? '#4e4e4e' : '#767676';
        rCtx.fillRect(x, y, cell, cell);
      }
    }
  }

  const setup = (can: HTMLCanvasElement, isColor: boolean) => {
    const t = new THREE.CanvasTexture(can);
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(5, 5);
    t.anisotropy = Math.min(8, maxAnisotropy);
    return t;
  };

  return {
    map: setup(cCan, true),
    bumpMap: setup(bCan, false),
    roughnessMap: setup(rCan, false),
  };
}

function createBrushedMetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const v = 112 + ((y * 37) % 36);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createAcousticGrilleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#141123';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#06050d';
    for (let y = 8; y < 124; y += 12) {
      const offset = ((y / 12) % 2) * 6;
      for (let x = 8 + offset; x < 250; x += 12) {
        ctx.beginPath();
        ctx.arc(x, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createEyeIrisTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    const cx = 128;
    const cy = 128;

    // Deep dark optical housing backing
    ctx.beginPath();
    ctx.arc(cx, cy, 122, 0, Math.PI * 2);
    ctx.fillStyle = '#080614';
    ctx.fill();

    // Glowing cyan/lilac iris halo
    const grad = ctx.createRadialGradient(cx, cy, 34, cx, cy, 110);
    grad.addColorStop(0, 'rgba(138, 232, 255, 0.95)');
    grad.addColorStop(0.45, 'rgba(169, 165, 243, 0.92)');
    grad.addColorStop(0.85, 'rgba(104, 96, 224, 0.35)');
    grad.addColorStop(1, 'rgba(16, 12, 32, 0)');
    ctx.beginPath();
    ctx.arc(cx, cy, 110, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Fine camera shutter/aperture calibration ticks
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2;
      const r1 = i % 3 === 0 ? 74 : 84;
      const r2 = 96;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
      ctx.stroke();
    }

    // Crisp outer reticle ring
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Dark optical pupil lens center
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fillStyle = '#05040d';
    ctx.fill();

    // Sharp micro specular highlight
    ctx.beginPath();
    ctx.arc(cx - 14, cy - 14, 7, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createCodeRibbonTexture(
  variant: 'primary' | 'secondary',
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 140;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Sleek architectural dark-glass strip
    ctx.fillStyle = 'rgba(16, 12, 32, 0.78)';
    ctx.fillRect(0, 14, canvas.width, 112);

    ctx.strokeStyle = variant === 'primary' ? 'rgba(169, 165, 243, 0.75)' : 'rgba(138, 232, 255, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(canvas.width, 14);
    ctx.moveTo(0, 126);
    ctx.lineTo(canvas.width, 126);
    ctx.stroke();

    ctx.font = '500 28px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
    const tokens =
      variant === 'primary'
        ? [
            { t: 'async function ', c: '#a9a5f3' },
            { t: 'inferKinematics', c: '#f8ec9e' },
            { t: '(tensor: NeuralMatrix) { ', c: '#ffffff' },
            { t: 'const ', c: '#a9a5f3' },
            { t: 'sync = await ', c: '#ffffff' },
            { t: 'TaqvionAI.solve(tensor); ', c: '#8ae8ff' },
            { t: 'return { confidence: 0.998 }; }', c: '#f8ec9e' },
          ]
        : [
            { t: '0x4F9A :: ', c: '#f8ec9e' },
            { t: 'SERVO_TORQUE = 14.8Nm  |  ', c: '#8ae8ff' },
            { t: 'VISION_FPS = 120Hz  |  ', c: '#ffffff' },
            { t: '<Agent status="AUTONOMOUS" />  |  ', c: '#a9a5f3' },
            { t: 'ERP_STREAM: OK', c: '#8ae8ff' },
          ];

    let curX = 28;
    tokens.forEach((tok) => {
      ctx.fillStyle = tok.c;
      ctx.fillText(tok.t, curX, 80);
      curX += ctx.measureText(tok.t).width;
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    grad.addColorStop(0, 'rgba(16, 12, 32, 0.28)');
    grad.addColorStop(0.45, 'rgba(16, 12, 32, 0.12)');
    grad.addColorStop(1, 'rgba(16, 12, 32, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------------------------------------------------------------------------
// Custom Anatomical Sculpture Geometries
// ---------------------------------------------------------------------------

function createSculptedShoulderPlateGeo(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.52, -0.32);
  shape.bezierCurveTo(-0.56, 0.08, -0.28, 0.34, 0.18, 0.34);
  shape.bezierCurveTo(0.44, 0.34, 0.54, 0.16, 0.48, -0.14);
  shape.bezierCurveTo(0.42, -0.34, 0.16, -0.44, -0.18, -0.42);
  shape.bezierCurveTo(-0.38, -0.4, -0.5, -0.38, -0.52, -0.32);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.04,
    bevelSegments: 6,
    curveSegments: 24,
  });
  geo.center();
  return geo;
}

function createChestShellGeo(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.48);
  shape.bezierCurveTo(0.46, -0.46, 0.88, -0.22, 0.96, 0.12);
  shape.bezierCurveTo(0.98, 0.3, 0.72, 0.44, 0.36, 0.46);
  shape.bezierCurveTo(0.16, 0.38, -0.16, 0.38, -0.36, 0.46);
  shape.bezierCurveTo(-0.72, 0.44, -0.98, 0.3, -0.96, 0.12);
  shape.bezierCurveTo(-0.88, -0.22, -0.46, -0.46, 0, -0.48);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.055,
    bevelSegments: 6,
    curveSegments: 28,
  });
  geo.center();
  return geo;
}

function createEarPodLatheGeo(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, -0.08),
    new THREE.Vector2(0.18, -0.08),
    new THREE.Vector2(0.21, -0.04),
    new THREE.Vector2(0.21, 0.02),
    new THREE.Vector2(0.17, 0.05),
    new THREE.Vector2(0.15, 0.05),
    new THREE.Vector2(0.14, 0.02),
    new THREE.Vector2(0.08, 0.02),
    new THREE.Vector2(0.07, 0.045),
    new THREE.Vector2(0.0, 0.045),
  ];
  return new THREE.LatheGeometry(pts, 40);
}

function createBustPlinthLatheGeo(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, -0.18),
    new THREE.Vector2(0.98, -0.18),
    new THREE.Vector2(1.04, -0.13),
    new THREE.Vector2(1.02, -0.05),
    new THREE.Vector2(0.86, 0.04),
    new THREE.Vector2(0.76, 0.12),
    new THREE.Vector2(0.0, 0.12),
  ];
  return new THREE.LatheGeometry(pts, 56);
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function HeroRoboticAiCanvas({
  crazyMode,
  className = 'nw-hero-video',
}: HeroRoboticAiCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const crazyRef = useRef<boolean>(crazyMode);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    crazyRef.current = crazyMode;
  }, [crazyMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const glCtx = renderer.getContext();
    const isSoftwareGl = detectSoftwareWebGL(glCtx);
    const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);

    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.pointerEvents = 'none';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 40);
    camera.position.set(0.06, 0.24, 6.4);
    camera.lookAt(0.0, -0.02, 0.0);

    // Studio IBL reflections via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.035);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Calibrated Studio 3-Point Lighting + Shadows
    const hemiLight = new THREE.HemisphereLight(0xfafaff, 0xbab7cc, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 2.35);
    keyLight.position.set(3.8, 5.2, 4.6);
    keyLight.castShadow = true;
    const shadowSize = isSoftwareGl ? 512 : 1024;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 14.0;
    keyLight.shadow.camera.left = -2.6;
    keyLight.shadow.camera.right = 2.6;
    keyLight.shadow.camera.top = 2.8;
    keyLight.shadow.camera.bottom = -2.6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
    keyLight.shadow.radius = 3.5;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xa9a5f3, 1.15);
    fillLight.position.set(-4.8, 1.8, 3.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.65);
    rimLight.position.set(-1.6, 4.2, -5.0);
    scene.add(rimLight);

    const coreAccentLight = new THREE.PointLight(0x8ae8ff, 1.8, 5.2, 1.6);
    coreAccentLight.position.set(0.0, -0.48, 1.0);
    scene.add(coreAccentLight);

    // Resource tracking for clean disposal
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

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const ceramicTex = createCeramicTextures(maxAnisotropy);
    trackTex(ceramicTex.map);
    trackTex(ceramicTex.bumpMap);
    trackTex(ceramicTex.roughnessMap);

    const carbonTex = createCarbonWeaveTextures(maxAnisotropy);
    trackTex(carbonTex.map);
    trackTex(carbonTex.bumpMap);
    trackTex(carbonTex.roughnessMap);

    const brushedTex = trackTex(createBrushedMetalTexture(maxAnisotropy));
    const grilleTex = trackTex(createAcousticGrilleTexture(maxAnisotropy));
    const irisTex = trackTex(createEyeIrisTexture(maxAnisotropy));
    const codeTexPrimary = trackTex(createCodeRibbonTexture('primary', maxAnisotropy));
    const codeTexSecondary = trackTex(createCodeRibbonTexture('secondary', maxAnisotropy));
    const shadowTex = trackTex(createContactShadowTexture());

    // Realistic PBR Materials
    const ceramicMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map: ceramicTex.map,
        bumpMap: ceramicTex.bumpMap,
        bumpScale: 0.009,
        roughnessMap: ceramicTex.roughnessMap,
        roughness: 0.85, // scaled by roughnessMap (~0.22 surface, 0.6 seam)
        metalness: 0.04,
        clearcoat: 0.88,
        clearcoatRoughness: 0.12,
        reflectivity: 0.9,
      }),
    );

    const carbonWeaveMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map: carbonTex.map,
        bumpMap: carbonTex.bumpMap,
        bumpScale: 0.012,
        roughnessMap: carbonTex.roughnessMap,
        roughness: 0.78,
        metalness: 0.35,
        clearcoat: 0.5,
        clearcoatRoughness: 0.2,
      }),
    );

    const darkTitaniumMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x151226,
        roughness: 0.32,
        metalness: 0.88,
        bumpMap: brushedTex,
        bumpScale: 0.006,
      }),
    );

    const brushedAlloyMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x9b9ae0,
        roughness: 0.24,
        metalness: 0.86,
        bumpMap: brushedTex,
        bumpScale: 0.008,
      }),
    );

    const chromeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe8e9f2,
        roughness: 0.08,
        metalness: 0.98,
      }),
    );

    const visorGlassMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x090714,
        roughness: 0.03,
        metalness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        ior: 1.54,
        reflectivity: 1.0,
        envMapIntensity: 1.75,
        transparent: true,
        depthWrite: false,
        opacity: 0.54,
      }),
    );

    const irisGlowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: irisTex,
        transparent: true,
      }),
    );

    const lilacGlowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xa9a5f3,
        emissive: new THREE.Color(0x8881f2),
        emissiveIntensity: 1.65,
        roughness: 0.2,
      }),
    );

    const cyanGlowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x8ae8ff,
        emissive: new THREE.Color(0x3ad6ff),
        emissiveIntensity: 1.9,
        roughness: 0.18,
      }),
    );

    const butterLedMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf8ec9e,
        emissive: new THREE.Color(0xebd267),
        emissiveIntensity: 1.25,
        roughness: 0.2,
      }),
    );

    const grilleMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: grilleTex,
        roughness: 0.55,
        metalness: 0.5,
      }),
    );

    // Root Group (angled gracefully toward the right-side headline)
    const rootGroup = new THREE.Group();
    rootGroup.position.set(0.0, -0.08, 0.0);
    scene.add(rootGroup);

    // Real-time Soft Cast Shadow Plane + Radial Contact AO onto #e8e8e8 Stage
    const shadowCatcher = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(6.0, 6.0)),
      trackMat(
        new THREE.ShadowMaterial({
          color: 0x100c20,
          opacity: 0.16,
        }),
      ),
    );
    shadowCatcher.rotation.x = -Math.PI / 2;
    shadowCatcher.position.set(0.0, -1.62, 0.0);
    shadowCatcher.receiveShadow = true;
    rootGroup.add(shadowCatcher);

    const aoContact = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(3.2, 2.6)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.65,
        }),
      ),
    );
    aoContact.rotation.x = -Math.PI / 2;
    aoContact.position.set(0.0, -1.615, 0.05);
    rootGroup.add(aoContact);

    // ------------------------------------------------------------------
    // HEROIC HUMANOID ROBOT BUST (Torso + Cervical Spine + Head)
    // ------------------------------------------------------------------
    const bustGroup = new THREE.Group();
    bustGroup.rotation.y = 0.22; // Slight natural three-quarter angle toward headline
    rootGroup.add(bustGroup);

    // 1. Machined Architectural Plinth / Base Collar
    const plinth = new THREE.Mesh(trackGeo(createBustPlinthLatheGeo()), darkTitaniumMat);
    plinth.position.set(0, -1.32, 0);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    bustGroup.add(plinth);

    const plinthAccentRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.95, 0.016, 16, 72)),
      brushedAlloyMat,
    );
    plinthAccentRing.rotation.x = Math.PI / 2;
    plinthAccentRing.position.set(0, -1.38, 0);
    bustGroup.add(plinthAccentRing);

    // 2. Sculpted Carbon-Fiber Inner Thorax + Contoured Ceramic Chest Armor
    const innerThorax = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.66, 0.82, 0.72, 42)),
      carbonWeaveMat,
    );
    innerThorax.position.set(0, -0.96, -0.02);
    innerThorax.castShadow = true;
    innerThorax.receiveShadow = true;
    bustGroup.add(innerThorax);

    const chestArmor = new THREE.Mesh(trackGeo(createChestShellGeo()), ceramicMat);
    chestArmor.position.set(0, -0.84, 0.14);
    chestArmor.scale.set(0.96, 0.94, 1.0);
    chestArmor.castShadow = true;
    chestArmor.receiveShadow = true;
    bustGroup.add(chestArmor);

    // Recessed Sternum Core Housing
    const sternumBezel = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.21, 0.032, 18, 48)),
      darkTitaniumMat,
    );
    sternumBezel.position.set(0, -0.82, 0.36);
    sternumBezel.castShadow = true;
    bustGroup.add(sternumBezel);

    const sternumInnerRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.155, 0.015, 14, 40)),
      brushedAlloyMat,
    );
    sternumInnerRing.position.set(0, -0.82, 0.372);
    bustGroup.add(sternumInnerRing);

    const sternumCore = new THREE.Mesh(
      trackGeo(new THREE.IcosahedronGeometry(0.11, 2)),
      cyanGlowMat,
    );
    sternumCore.position.set(0, -0.82, 0.34);
    bustGroup.add(sternumCore);

    const sternumGlass = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.18, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.45)),
      visorGlassMat,
    );
    sternumGlass.rotation.x = Math.PI / 2;
    sternumGlass.position.set(0, -0.82, 0.25);
    bustGroup.add(sternumGlass);

    // Fastener studs around sternum bezel
    const studGeo = trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 10));
    studGeo.rotateX(Math.PI / 2);
    const studInst = new THREE.InstancedMesh(studGeo, chromeMat, 12);
    const _m4 = new THREE.Matrix4();
    const _v3 = new THREE.Vector3();
    const _q = new THREE.Quaternion();
    const _sc = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      _v3.set(Math.cos(a) * 0.215, -0.82 + Math.sin(a) * 0.215, 0.388);
      _m4.compose(_v3, _q, _sc);
      studInst.setMatrixAt(i, _m4);
    }
    studInst.instanceMatrix.needsUpdate = true;
    studInst.computeBoundingSphere();
    bustGroup.add(studInst);

    // Left & Right Sculpted Clavicle & Shoulder Pauldrons + Upper Deltoid Bust Cut
    const shoulderPlateGeo = trackGeo(createSculptedShoulderPlateGeo());
    [-1, 1].forEach((side) => {
      const shoulderGrp = new THREE.Group();
      shoulderGrp.position.set(side * 0.92, -0.78, -0.02);
      bustGroup.add(shoulderGrp);

      // Shoulder rotary ball joint
      const rotaryDrum = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 32)),
        darkTitaniumMat,
      );
      rotaryDrum.rotation.z = Math.PI / 2;
      rotaryDrum.position.set(-side * 0.08, -0.08, 0);
      rotaryDrum.castShadow = true;
      shoulderGrp.add(rotaryDrum);

      const trimRing = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.24, 0.02, 14, 36)),
        brushedAlloyMat,
      );
      trimRing.rotation.y = Math.PI / 2;
      trimRing.position.set(side * 0.03, -0.08, 0);
      shoulderGrp.add(trimRing);

      // Curved ceramic pauldron armor cap
      const pauldron = new THREE.Mesh(shoulderPlateGeo, ceramicMat);
      pauldron.scale.set(side * 0.72, 0.72, 0.85);
      pauldron.rotation.set(0.18, side * 0.32, -side * 0.36);
      pauldron.position.set(side * 0.14, 0.04, 0.06);
      pauldron.castShadow = true;
      pauldron.receiveShadow = true;
      shoulderGrp.add(pauldron);

      // Upper deltoid tapered arm stub (museum bust cut)
      const deltoid = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.24, 0.19, 0.52, 32)),
        carbonWeaveMat,
      );
      deltoid.position.set(side * 0.24, -0.38, 0.0);
      deltoid.rotation.z = side * 0.14;
      deltoid.castShadow = true;
      deltoid.receiveShadow = true;
      shoulderGrp.add(deltoid);

      const armCap = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.19, 0.018, 12, 32)),
        darkTitaniumMat,
      );
      armCap.rotation.x = Math.PI / 2;
      armCap.rotation.y = -side * 0.14;
      armCap.position.set(side * 0.275, -0.63, 0.0);
      shoulderGrp.add(armCap);
    });

    // 3. Articulated Neck & Cervical Hydraulics
    const neckCollar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.36, 0.44, 0.14, 36)),
      darkTitaniumMat,
    );
    neckCollar.position.set(0, -0.42, 0.0);
    neckCollar.castShadow = true;
    bustGroup.add(neckCollar);

    const neckCollarAccent = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.38, 0.018, 14, 48)),
      brushedAlloyMat,
    );
    neckCollarAccent.rotation.x = Math.PI / 2;
    neckCollarAccent.position.set(0, -0.35, 0.0);
    bustGroup.add(neckCollarAccent);

    // 6 Articulated Cervical Vertebrae Discs
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const r = THREE.MathUtils.lerp(0.24, 0.18, t);
      const vRing = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(r, r * 1.05, 0.06, 28)),
        i % 2 === 0 ? darkTitaniumMat : carbonWeaveMat,
      );
      vRing.position.set(0, -0.31 + i * 0.072, -0.04 + Math.sin(t * Math.PI) * 0.025);
      vRing.castShadow = true;
      bustGroup.add(vRing);
    }

    // Braided Curved Cervical Conduit Cables (TubeGeometry)
    const cableCurveDefs = [
      [
        new THREE.Vector3(-0.28, -0.44, -0.06),
        new THREE.Vector3(-0.31, -0.22, -0.14),
        new THREE.Vector3(-0.22, 0.04, -0.08),
      ],
      [
        new THREE.Vector3(0.28, -0.44, -0.06),
        new THREE.Vector3(0.31, -0.22, -0.14),
        new THREE.Vector3(0.22, 0.04, -0.08),
      ],
      [
        new THREE.Vector3(-0.18, -0.42, 0.14),
        new THREE.Vector3(-0.21, -0.2, 0.12),
        new THREE.Vector3(-0.14, 0.04, 0.06),
      ],
      [
        new THREE.Vector3(0.18, -0.42, 0.14),
        new THREE.Vector3(0.21, -0.2, 0.12),
        new THREE.Vector3(0.14, 0.04, 0.06),
      ],
    ];
    cableCurveDefs.forEach((pts) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      const cable = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(curve, 24, 0.026, 12, false)),
        carbonWeaveMat,
      );
      cable.castShadow = true;
      bustGroup.add(cable);
    });

    // Twin Telescoping Chrome Hydraulic Pistons (track head articulation!)
    interface PistonPair {
      basePos: THREE.Vector3;
      headLocalAnchor: THREE.Vector3;
      barrel: THREE.Mesh;
      rod: THREE.Mesh;
    }
    const hydraulicPistons: PistonPair[] = [];
    const pistonBarrelGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.036, 0.28, 18));
    pistonBarrelGeo.translate(0, 0.14, 0);
    const pistonRodGeo = trackGeo(new THREE.CylinderGeometry(0.017, 0.017, 0.3, 16));
    pistonRodGeo.translate(0, 0.15, 0);

    [-1, 1].forEach((side) => {
      const barrel = new THREE.Mesh(pistonBarrelGeo, darkTitaniumMat);
      const rod = new THREE.Mesh(pistonRodGeo, chromeMat);
      const basePos = new THREE.Vector3(side * 0.25, -0.38, 0.16);
      barrel.position.copy(basePos);
      barrel.castShadow = true;
      rod.castShadow = true;
      bustGroup.add(barrel);
      bustGroup.add(rod);
      hydraulicPistons.push({
        basePos,
        headLocalAnchor: new THREE.Vector3(side * 0.19, -0.19, 0.11),
        barrel,
        rod,
      });
    });

    // ------------------------------------------------------------------
    // 4. PHOTOREALISTIC HUMANOID ANDROID HEAD (Multi-Piece Armor + Glass)
    // ------------------------------------------------------------------
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.28, 0.02);
    bustGroup.add(headPivot);

    // Recessed Dark Carbon/Titanium Cranial Subframe (visible through panel seams!)
    const innerSkullGeo = trackGeo(new THREE.SphereGeometry(0.56, 40, 32));
    innerSkullGeo.scale(0.87, 1.06, 0.98);
    const innerSkull = new THREE.Mesh(innerSkullGeo, carbonWeaveMat);
    innerSkull.castShadow = true;
    headPivot.add(innerSkull);

    // Outer Sculpted Pearl Ceramic Cranial Dome (Split slightly above brow)
    const upperCraniumGeo = trackGeo(
      new THREE.SphereGeometry(0.595, 48, 36, 0, Math.PI * 2, 0, Math.PI * 0.56),
    );
    upperCraniumGeo.scale(0.89, 1.08, 1.01);
    const upperCranium = new THREE.Mesh(upperCraniumGeo, ceramicMat);
    upperCranium.position.set(0, 0.03, -0.01);
    upperCranium.castShadow = true;
    upperCranium.receiveShadow = true;
    headPivot.add(upperCranium);

    // Back Occipital Ceramic Plate (-Z back of skull)
    const occiputGeo = trackGeo(
      new THREE.SphereGeometry(0.59, 40, 28, Math.PI * 1.12, Math.PI * 0.76, Math.PI * 0.45, Math.PI * 0.4),
    );
    occiputGeo.scale(0.88, 1.04, 1.02);
    const occiput = new THREE.Mesh(occiputGeo, ceramicMat);
    occiput.position.set(0, 0.0, -0.02);
    occiput.castShadow = true;
    headPivot.add(occiput);

    // Sculpted Supraorbital Brow Ridge (gives realistic human focus & expression!)
    const browCurve = new THREE.Shape();
    browCurve.moveTo(-0.46, 0.02);
    browCurve.quadraticCurveTo(-0.22, 0.14, 0, 0.08);
    browCurve.quadraticCurveTo(0.22, 0.14, 0.46, 0.02);
    browCurve.quadraticCurveTo(0.49, 0.12, 0.42, 0.19);
    browCurve.quadraticCurveTo(0, 0.28, -0.42, 0.19);
    browCurve.quadraticCurveTo(-0.49, 0.12, -0.46, 0.02);

    const browGeo = trackGeo(
      new THREE.ExtrudeGeometry(browCurve, {
        depth: 0.24,
        bevelEnabled: true,
        bevelThickness: 0.026,
        bevelSize: 0.02,
        bevelSegments: 5,
      }),
    );
    browGeo.center();
    const browArch = new THREE.Mesh(browGeo, ceramicMat);
    browArch.position.set(0, 0.17, 0.45);
    browArch.rotation.x = 0.22;
    browArch.castShadow = true;
    browArch.receiveShadow = true;
    headPivot.add(browArch);

    // Smoked Obsidian Curved Sapphire Faceplate Visor (+Z front of face)
    const visorGeo = trackGeo(
      new THREE.SphereGeometry(0.585, 48, 36, Math.PI * 0.16, Math.PI * 0.68, Math.PI * 0.34, Math.PI * 0.36),
    );
    visorGeo.scale(0.86, 1.02, 1.02);
    const visor = new THREE.Mesh(visorGeo, visorGlassMat);
    visor.position.set(0, 0.03, 0.02);
    visor.renderOrder = 2;
    headPivot.add(visor);

    // Left & Right Cheekbone Fairing Armor
    [-1, 1].forEach((side) => {
      const cheekShape = new THREE.Shape();
      cheekShape.moveTo(0, -0.26);
      cheekShape.bezierCurveTo(0.24, -0.22, 0.34, -0.02, 0.32, 0.16);
      cheekShape.bezierCurveTo(0.18, 0.12, 0.06, 0.02, -0.04, -0.08);
      cheekShape.closePath();

      const cheekGeo = trackGeo(
        new THREE.ExtrudeGeometry(cheekShape, {
          depth: 0.16,
          bevelEnabled: true,
          bevelThickness: 0.03,
          bevelSize: 0.024,
          bevelSegments: 5,
        }),
      );
      cheekGeo.center();
      const cheek = new THREE.Mesh(cheekGeo, ceramicMat);
      cheek.scale.x = side;
      cheek.position.set(side * 0.34, -0.22, 0.34);
      cheek.rotation.set(-0.14, side * 0.52, -side * 0.16);
      cheek.castShadow = true;
      cheek.receiveShadow = true;
      headPivot.add(cheek);
    });

    // Articulated Jaw / Chin Shield & Acoustic Voice Grille
    const jawPlate = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.29, 0.21, 0.32, 32, 1, false, -Math.PI * 0.45, Math.PI * 0.9)),
      darkTitaniumMat,
    );
    jawPlate.position.set(0, -0.36, 0.24);
    jawPlate.rotation.x = 0.22;
    jawPlate.castShadow = true;
    headPivot.add(jawPlate);

    const chinPlate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.28, 0.14, 0.18)),
      ceramicMat,
    );
    chinPlate.position.set(0, -0.45, 0.41);
    chinPlate.rotation.x = 0.26;
    chinPlate.castShadow = true;
    headPivot.add(chinPlate);

    const voiceGrille = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.23, 0.21, 0.12, 24, 1, false, -Math.PI * 0.34, Math.PI * 0.68)),
      grilleMat,
    );
    voiceGrille.position.set(0, -0.32, 0.285);
    voiceGrille.rotation.x = 0.2;
    headPivot.add(voiceGrille);

    // Dual Multi-Element Optical Camera Eyes (mounted inside behind visor glass!)
    const eyeGroups: THREE.Group[] = [];
    const irisMeshes: THREE.Mesh[] = [];
    [-1, 1].forEach((side) => {
      const eyeSocket = new THREE.Group();
      eyeSocket.position.set(side * 0.195, 0.04, 0.485);
      eyeSocket.rotation.y = side * 0.14;
      headPivot.add(eyeSocket);

      const housingBarrel = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.11, 0.12, 0.1, 32)),
        darkTitaniumMat,
      );
      housingBarrel.rotation.x = Math.PI / 2;
      eyeSocket.add(housingBarrel);

      const eyeGimbal = new THREE.Group();
      eyeSocket.add(eyeGimbal);

      const irisRing = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.086, 0.012, 14, 36)),
        brushedAlloyMat,
      );
      irisRing.position.z = 0.052;
      eyeGimbal.add(irisRing);

      const irisDisc = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.082, 32)), irisGlowMat);
      irisDisc.position.z = 0.054;
      eyeGimbal.add(irisDisc);
      irisMeshes.push(irisDisc);

      const eyeLens = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.085, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.42)),
        visorGlassMat,
      );
      eyeLens.rotation.x = Math.PI / 2;
      eyeLens.position.z = 0.01;
      eyeGimbal.add(eyeLens);

      eyeGroups.push(eyeGimbal);
    });

    // Subtle Center Bridge Optical Array Line
    const noseBridge = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.024, 0.18, 0.04)),
      darkTitaniumMat,
    );
    noseBridge.position.set(0, -0.05, 0.54);
    noseBridge.rotation.x = -0.15;
    headPivot.add(noseBridge);

    // Coaxial Temporal Ear Rotary Sensor Pods
    const earPodGeo = trackGeo(createEarPodLatheGeo());
    [-1, 1].forEach((side) => {
      const podGrp = new THREE.Group();
      podGrp.position.set(side * 0.54, 0.01, -0.02);
      headPivot.add(podGrp);

      const podBody = new THREE.Mesh(earPodGeo, brushedAlloyMat);
      podBody.rotation.z = -side * (Math.PI / 2);
      podBody.castShadow = true;
      podGrp.add(podBody);

      const podHalo = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.115, 0.009, 12, 36)),
        lilacGlowMat,
      );
      podHalo.rotation.y = Math.PI / 2;
      podHalo.position.x = side * 0.055;
      podGrp.add(podHalo);

      const statusPip = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.024, 16, 16)),
        butterLedMat,
      );
      statusPip.position.set(side * 0.062, 0.0, 0.0);
      podGrp.add(statusPip);
    });

    // ------------------------------------------------------------------
    // SUBTLE CODE TELEMETRY ARCS & AI NEURAL RING
    // ------------------------------------------------------------------
    const orbitGroup = new THREE.Group();
    orbitGroup.position.set(0.0, -0.24, 0.0);
    rootGroup.add(orbitGroup);

    // Curved Glass Code Telemetry Arc 1 (Primary)
    const ribbonArc1 = new THREE.Mesh(
      trackGeo(
        new THREE.CylinderGeometry(1.52, 1.52, 0.15, 72, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
      ),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: codeTexPrimary,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          opacity: 0.9,
        }),
      ),
    );
    ribbonArc1.rotation.set(0.24, -0.25, -0.14);
    ribbonArc1.position.set(0, -0.28, 0.08);
    orbitGroup.add(ribbonArc1);

    // Curved Glass Code Telemetry Arc 2 (Secondary high halo)
    const ribbonArc2 = new THREE.Mesh(
      trackGeo(
        new THREE.CylinderGeometry(1.24, 1.24, 0.11, 64, 1, true, Math.PI * 0.55, Math.PI * 0.72),
      ),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: codeTexSecondary,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          opacity: 0.85,
        }),
      ),
    );
    ribbonArc2.rotation.set(-0.22, 0.35, 0.18);
    ribbonArc2.position.set(0, 0.62, -0.05);
    orbitGroup.add(ribbonArc2);

    // Fine Architectural Precision Rings Framing the Bust
    const outerPrecisionRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.44, 0.008, 12, 120)),
      darkTitaniumMat,
    );
    outerPrecisionRing.rotation.set(Math.PI / 2.25, 0.2, 0);
    outerPrecisionRing.position.set(0, 0.05, -0.12);
    orbitGroup.add(outerPrecisionRing);

    const innerPrecisionRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.16, 0.007, 12, 100)),
      brushedAlloyMat,
    );
    innerPrecisionRing.rotation.set(-Math.PI / 2.8, -0.25, 0.15);
    innerPrecisionRing.position.set(0, 0.35, -0.1);
    orbitGroup.add(innerPrecisionRing);

    // Instanced Floating Micro Neural Nodes around Halo
    const nodeCount = 28;
    const nodeGeo = trackGeo(new THREE.SphereGeometry(0.02, 10, 10));
    const nodeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: new THREE.Color(0xa9a5f3),
        emissiveIntensity: 1.15,
        roughness: 0.2,
      }),
    );
    const neuralNodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const nodeBasePts: THREE.Vector3[] = [];
    const _nMat = new THREE.Matrix4();
    const _nPos = new THREE.Vector3();
    const _nScale = new THREE.Vector3(1, 1, 1);
    const _nCol = new THREE.Color();

    for (let i = 0; i < nodeCount; i++) {
      const a = (i / nodeCount) * Math.PI * 2;
      const rad = 1.12 + (i % 3) * 0.18;
      const v = new THREE.Vector3(
        Math.cos(a) * rad,
        0.18 + Math.sin(a * 2.0) * 0.36 + (i % 2 === 0 ? 0.15 : -0.15),
        Math.sin(a) * rad * 0.78 - 0.15,
      );
      nodeBasePts.push(v);
      _nMat.compose(v, _q, _nScale);
      neuralNodes.setMatrixAt(i, _nMat);
      _nCol.setHex(i % 4 === 0 ? 0xf8ec9e : i % 2 === 0 ? 0x8ae8ff : 0xa9a5f3);
      neuralNodes.setColorAt(i, _nCol);
    }
    neuralNodes.instanceMatrix.needsUpdate = true;
    if (neuralNodes.instanceColor) neuralNodes.instanceColor.needsUpdate = true;
    neuralNodes.computeBoundingSphere();
    orbitGroup.add(neuralNodes);

    // ResizeObserver for dynamic scaling with --u
    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    // Smooth interactive pointer tracking
    let targetPtrX = 0.08;
    let targetPtrY = 0;
    let curPtrX = 0.08;
    let curPtrY = 0;

    const onPointerMove = (e: PointerEvent) => {
      const w = window.innerWidth || 1440;
      const h = window.innerHeight || 900;
      targetPtrX = THREE.MathUtils.clamp((e.clientX / w - 0.5) * 2, -1, 1);
      targetPtrY = THREE.MathUtils.clamp((e.clientY / h - 0.5) * 2, -1, 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const afterDraw = (cb: () => void): number => {
      if (isSoftwareGl && glCtx instanceof WebGL2RenderingContext) {
        const sync = glCtx.fenceSync(glCtx.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          glCtx.flush();
          const poll = () => {
            const status = glCtx.clientWaitSync(sync, 0, 0);
            if (status === glCtx.TIMEOUT_EXPIRED) {
              requestAnimationFrame(poll);
            } else {
              glCtx.deleteSync(sync);
              cb();
            }
          };
          return requestAnimationFrame(poll);
        }
      }
      return requestAnimationFrame(cb);
    };

    // Pre-allocated math helpers for hydraulic articulation
    const _worldTarget = new THREE.Vector3();
    const _localTarget = new THREE.Vector3();
    const _dir = new THREE.Vector3();
    const _negDir = new THREE.Vector3();
    const _up = new THREE.Vector3(0, 1, 0);
    const _pistonQuat = new THREE.Quaternion();

    let disposed = false;
    let rafHandle = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const renderFrame = (timeSec: number, dt: number) => {
      const isCrazy = crazyRef.current;
      const motionGain = isCrazy ? 1.0 : 0.32;

      curPtrX = THREE.MathUtils.damp(curPtrX, targetPtrX, 4.8, dt);
      curPtrY = THREE.MathUtils.damp(curPtrY, targetPtrY, 4.8, dt);

      // Subtle living servo breathing & studio turntable poise
      bustGroup.position.y = Math.sin(timeSec * 1.15) * (isCrazy ? 0.025 : 0.008);
      bustGroup.rotation.y =
        0.22 + curPtrX * (isCrazy ? 0.22 : 0.11) + Math.sin(timeSec * 0.42) * 0.045;
      bustGroup.rotation.x = curPtrY * (isCrazy ? 0.07 : 0.035);

      // Head tracks viewer with authentic servo micro-damping
      headPivot.rotation.y = curPtrX * (isCrazy ? 0.28 : 0.14) + Math.sin(timeSec * 0.65) * 0.05;
      headPivot.rotation.x =
        curPtrY * (isCrazy ? 0.18 : 0.09) + Math.cos(timeSec * 0.58) * 0.025;
      headPivot.rotation.z = -curPtrX * 0.045;

      // Optical camera eyes track even more responsively behind curved sapphire visor
      eyeGroups.forEach((eye) => {
        eye.rotation.y = curPtrX * 0.26;
        eye.rotation.x = curPtrY * 0.18;
      });
      irisMeshes.forEach((disc) => {
        disc.rotation.z = timeSec * 0.4 * motionGain;
      });

      // Update world matrices once so hydraulic pistons articulate accurately to head anchors
      bustGroup.updateMatrixWorld(true);
      hydraulicPistons.forEach((p) => {
        _worldTarget.copy(p.headLocalAnchor);
        headPivot.localToWorld(_worldTarget);
        _localTarget.copy(_worldTarget);
        bustGroup.worldToLocal(_localTarget);

        _dir.subVectors(_localTarget, p.basePos);
        const len = Math.max(0.05, _dir.length());
        _dir.divideScalar(len);
        _pistonQuat.setFromUnitVectors(_up, _dir);

        p.barrel.quaternion.copy(_pistonQuat);
        p.rod.position.copy(_localTarget);
        _negDir.copy(_dir).negate();
        p.rod.quaternion.setFromUnitVectors(_up, _negDir);
      });

      // Chest core pulse & rotation
      sternumCore.rotation.y = timeSec * 0.85 * motionGain;
      sternumCore.rotation.x = timeSec * 0.45 * motionGain;
      coreAccentLight.intensity = 1.65 + Math.sin(timeSec * 2.4) * (isCrazy ? 0.45 : 0.15);

      // Subtle Code Telemetry Arcs & Precision Halo
      codeTexPrimary.offset.x = -(timeSec * (isCrazy ? 0.065 : 0.022)) % 1;
      codeTexSecondary.offset.x = (timeSec * (isCrazy ? 0.05 : 0.018)) % 1;

      ribbonArc1.rotation.y = -0.25 + Math.sin(timeSec * 0.4) * 0.12 + curPtrX * 0.08;
      ribbonArc2.rotation.y = 0.35 - Math.cos(timeSec * 0.35) * 0.12 - curPtrX * 0.06;

      outerPrecisionRing.rotation.z = timeSec * 0.28 * motionGain;
      innerPrecisionRing.rotation.z = -timeSec * 0.36 * motionGain;

      // Synaptic neural micro-nodes orbiting smoothly
      neuralNodes.rotation.y = timeSec * 0.18 * motionGain;
      for (let i = 0; i < nodeCount; i++) {
        const bp = nodeBasePts[i];
        const pulse = 0.82 + Math.sin(timeSec * 2.4 + i * 0.7) * (isCrazy ? 0.22 : 0.08);
        _nPos.set(
          bp.x,
          bp.y + Math.sin(timeSec * 1.4 + i) * (isCrazy ? 0.03 : 0.01),
          bp.z,
        );
        _nScale.setScalar(pulse);
        _nMat.compose(_nPos, _q, _nScale);
        neuralNodes.setMatrixAt(i, _nMat);
      }
      neuralNodes.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    };

    if (prefersReduced) {
      renderFrame(0.8, 0.016);
    } else {
      const tick = (now: number) => {
        if (disposed) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        elapsed += dt;
        renderFrame(elapsed, dt);
        rafHandle = afterDraw(() => {
          if (!disposed) {
            rafHandle = requestAnimationFrame(tick);
          }
        });
      };
      rafHandle = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafHandle);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('webglcontextlost', onContextLost);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();

      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        className={className}
        aria-hidden="true"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg viewBox="0 0 320 320" className="w-[70%] h-[70%]" fill="none">
          <circle cx="160" cy="160" r="118" stroke="#141123" strokeWidth="2.5" strokeDasharray="8 6" />
          <path d="M108 118c0-30 23-52 52-52s52 22 52 52v34c0 28-23 50-52 50s-52-22-52-50v-34z" fill="#141123" />
          <rect x="118" y="102" width="84" height="32" rx="16" fill="#090714" stroke="#9898ea" strokeWidth="2" />
          <circle cx="142" cy="118" r="7" fill="#8ae8ff" />
          <circle cx="178" cy="118" r="7" fill="#8ae8ff" />
          <path d="M90 240c10-28 38-42 70-42s60 14 70 42" stroke="#141123" strokeWidth="14" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return <div ref={containerRef} className={className} aria-hidden="true" />;
}
