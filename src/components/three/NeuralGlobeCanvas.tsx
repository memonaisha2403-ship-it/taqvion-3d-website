import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { AnimationConfig } from '../../types/cms.ts';

interface NeuralGlobeCanvasProps {
  animationConfig?: AnimationConfig;
  primaryNavy?: string;
  cyan?: string;
  electricCyan?: string;
}

const _vec3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3(1, 1, 1);

export default function NeuralGlobeCanvas({
  animationConfig,
  primaryNavy = '#020B2D',
  cyan = '#12D9FF',
  electricCyan = '#00E5FF',
}: NeuralGlobeCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  const enabled = animationConfig?.enabled !== false && animationConfig?.hero3dEnabled !== false;
  const intensity = animationConfig?.intensity ?? 'medium';
  const speedMultiplier = animationConfig?.globeRotationSpeed ?? 1;
  const particleCountTarget = Math.min(
    1400,
    Math.max(180, animationConfig?.particleDensity ?? 900),
  );
  const scrollParallax = animationConfig?.scrollParallax !== false;
  const respectReducedMotion = animationConfig?.respectReducedMotion !== false;

  useEffect(() => {
    const prefersReduced =
      respectReducedMotion &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!enabled || prefersReduced) {
      setFallbackMode(true);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    setFallbackMode(false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(new THREE.Color(primaryNavy), 0.045);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.3, 8.6);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // Three-point studio lighting
    const hemi = new THREE.HemisphereLight(new THREE.Color(cyan), new THREE.Color(primaryNavy), 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(5, 6, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(new THREE.Color(electricCyan), 2.6);
    rimLight.position.set(-6, -3, -5);
    scene.add(rimLight);

    // Composite multi-part 3D Neural Globe Assembly (6 distinct structural layers)
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const disposables: Array<{ dispose: () => void }> = [];

    // 1. Inner metallic core sphere
    const coreGeo = new THREE.IcosahedronGeometry(1.52, 3);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(primaryNavy).lerp(new THREE.Color('#091b56'), 0.35),
      metalness: 0.9,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    globeGroup.add(coreMesh);
    disposables.push(coreGeo, coreMat);

    // 2. Geodesic lattice shell
    const wireGeo = new THREE.IcosahedronGeometry(1.92, 2);
    const wireEdges = new THREE.EdgesGeometry(wireGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(cyan),
      transparent: true,
      opacity: 0.36,
    });
    const wireLines = new THREE.LineSegments(wireEdges, wireMat);
    globeGroup.add(wireLines);
    disposables.push(wireGeo, wireEdges, wireMat);

    // 3. Precision metallic orbital rings (3-part bezel architecture)
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xd8f3ff,
      metalness: 0.94,
      roughness: 0.2,
    });
    const ringGeo1 = new THREE.TorusGeometry(2.38, 0.022, 16, 120);
    const ring1 = new THREE.Mesh(ringGeo1, ringMat);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.12;
    globeGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.68, 0.014, 16, 120);
    const ring2 = new THREE.Mesh(ringGeo2, ringMat);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.z = Math.PI * 0.22;
    globeGroup.add(ring2);

    const accentRingGeo = new THREE.TorusGeometry(2.14, 0.012, 12, 100);
    const accentRingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(electricCyan),
      emissive: new THREE.Color(electricCyan),
      emissiveIntensity: 1.2,
      roughness: 0.35,
      metalness: 0.2,
    });
    const ring3 = new THREE.Mesh(accentRingGeo, accentRingMat);
    ring3.rotation.y = Math.PI * 0.5;
    globeGroup.add(ring3);
    disposables.push(ringMat, ringGeo1, ringGeo2, accentRingGeo, accentRingMat);

    // 4. Fibonacci sphere neural nodes (InstancedMesh)
    const nodeCount = intensity === 'low' ? 42 : intensity === 'high' ? 88 : 64;
    const nodeRadius = 2.02;
    const nodePoints: THREE.Vector3[] = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < nodeCount; i++) {
      const y = 1 - (i / (nodeCount - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      nodePoints.push(
        new THREE.Vector3(
          Math.cos(theta) * r * nodeRadius,
          y * nodeRadius,
          Math.sin(theta) * r * nodeRadius,
        ),
      );
    }

    const nodeGeo = new THREE.SphereGeometry(0.042, 12, 12);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(electricCyan),
      emissive: new THREE.Color(electricCyan),
      emissiveIntensity: 1.8,
      roughness: 0.2,
      metalness: 0.1,
    });
    const instancedNodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    nodePoints.forEach((pt, idx) => {
      _mat4.compose(pt, _quat, _scale);
      instancedNodes.setMatrixAt(idx, _mat4);
    });
    instancedNodes.instanceMatrix.needsUpdate = true;
    instancedNodes.computeBoundingSphere();
    globeGroup.add(instancedNodes);
    disposables.push(nodeGeo, nodeMat);

    // 5. Glowing neural connections between adjacent nodes
    const connectionVertices: number[] = [];
    for (let i = 0; i < nodePoints.length; i++) {
      for (let j = i + 1; j < nodePoints.length; j++) {
        if (nodePoints[i].distanceTo(nodePoints[j]) < 1.05) {
          connectionVertices.push(
            nodePoints[i].x,
            nodePoints[i].y,
            nodePoints[i].z,
            nodePoints[j].x,
            nodePoints[j].y,
            nodePoints[j].z,
          );
        }
      }
    }
    const connGeo = new THREE.BufferGeometry();
    connGeo.setAttribute('position', new THREE.Float32BufferAttribute(connectionVertices, 3));
    const connMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(electricCyan),
      transparent: true,
      opacity: 0.65,
    });
    const connLines = new THREE.LineSegments(connGeo, connMat);
    globeGroup.add(connLines);
    disposables.push(connGeo, connMat);

    // 6. Subtle depth particles
    const densityFactor = intensity === 'low' ? 0.5 : intensity === 'high' ? 1.2 : 1;
    const pCount = Math.floor(particleCountTarget * densityFactor);
    const pPositions = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const dist = 3.2 + Math.random() * 9;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pPositions[i * 3] = dist * Math.sin(phi) * Math.cos(theta);
      pPositions[i * 3 + 1] = dist * Math.sin(phi) * Math.sin(theta) * 0.65;
      pPositions[i * 3 + 2] = dist * Math.cos(phi) - 1.5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: new THREE.Color(cyan),
      size: 0.032,
      transparent: true,
      opacity: 0.55,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);
    disposables.push(particleGeo, particleMat);

    // Offset globe gently to the right on desktop viewports so split hero typography stays 100% legible
    const updateLayoutOffset = (w: number) => {
      globeGroup.position.x = w >= 1024 ? 1.85 : 0;
      globeGroup.position.y = w >= 1024 ? 0.05 : -0.35;
      const baseScale = w >= 1024 ? 1 : 0.78;
      globeGroup.scale.setScalar(baseScale);
    };
    updateLayoutOffset(width);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerX = 0;
    let pointerY = 0;
    let scrollProgress = 0;

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const onScroll = () => {
      if (!scrollParallax) return;
      scrollProgress = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      updateLayoutOffset(w);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackMode(true);
    };

    const onContextRestored = () => {
      setFallbackMode(false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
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
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      globeGroup.rotation.y += delta * 0.22 * speedMultiplier;
      globeGroup.rotation.x = THREE.MathUtils.damp(
        globeGroup.rotation.x,
        pointerY * 0.24 + scrollProgress * 0.28,
        3.5,
        delta,
      );
      globeGroup.rotation.z = THREE.MathUtils.damp(
        globeGroup.rotation.z,
        -pointerX * 0.16,
        3.5,
        delta,
      );

      ring1.rotation.z += delta * 0.16 * speedMultiplier;
      ring2.rotation.y -= delta * 0.12 * speedMultiplier;
      ring3.rotation.x = Math.sin(elapsed * 0.4) * 0.35;

      particles.rotation.y = elapsed * 0.025 * speedMultiplier;

      _vec3.set(
        pointerX * 0.35,
        0.3 - pointerY * 0.2 - scrollProgress * 0.65,
        8.6 + scrollProgress * 1.4,
      );
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _vec3.x, 3, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _vec3.y, 3, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _vec3.z, 3, delta);
      camera.lookAt(globeGroup.position.x * 0.35, 0, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      disposables.forEach((d) => d.dispose());
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [enabled, intensity, speedMultiplier, particleCountTarget, scrollParallax, respectReducedMotion, primaryNavy, cyan, electricCyan]);

  if (fallbackMode) {
    return (
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        aria-hidden="true"
        style={{ backgroundColor: primaryNavy }}
      >
        <svg
          className="absolute right-[-10%] top-1/2 -translate-y-1/2 w-[620px] h-[620px] opacity-35"
          viewBox="0 0 400 400"
          fill="none"
        >
          <circle cx="200" cy="200" r="150" stroke={cyan} strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="200" cy="200" r="115" stroke={electricCyan} strokeWidth="1.2" />
          <ellipse cx="200" cy="200" rx="150" ry="56" stroke={cyan} strokeWidth="1" transform="rotate(-24 200 200)" />
          <ellipse cx="200" cy="200" rx="150" ry="56" stroke={electricCyan} strokeWidth="1" transform="rotate(28 200 200)" />
        </svg>
      </div>
    );
  }

  return <div ref={mountRef} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
}
