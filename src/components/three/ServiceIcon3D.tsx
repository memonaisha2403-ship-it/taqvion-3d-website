import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface ServiceIcon3DProps {
  kind: string;
  enabled?: boolean;
  hovered?: boolean;
}

export default function ServiceIcon3D({ kind, enabled = true, hovered = false }: ServiceIcon3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const hoveredRef = useRef(hovered);
  hoveredRef.current = hovered;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!enabled || prefersReduced) return;

    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, alpha: true });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(68, 68);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 20);
    camera.position.set(0, 0.4, 3.6);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    pmrem.dispose();

    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(2, 3, 4);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xa9a5f3, 2.5);
    rim.position.set(-3, -2, -2);
    scene.add(rim);

    const group = new THREE.Group();
    scene.add(group);

    const navyMat = new THREE.MeshStandardMaterial({
      color: 0x1e193b,
      metalness: 0.85,
      roughness: 0.22,
    });
    const cyanMat = new THREE.MeshStandardMaterial({
      color: 0xa9a5f3,
      emissive: 0x6b66d4,
      emissiveIntensity: 0.55,
      metalness: 0.45,
      roughness: 0.25,
    });

    const geometries: THREE.BufferGeometry[] = [];

    if (kind === 'globe') {
      const s = new THREE.IcosahedronGeometry(0.82, 1);
      const r = new THREE.TorusGeometry(1.06, 0.045, 12, 48);
      geometries.push(s, r);
      group.add(new THREE.Mesh(s, navyMat));
      const ring = new THREE.Mesh(r, cyanMat);
      ring.rotation.x = 1.1;
      group.add(ring);
    } else if (kind === 'neural') {
      const c = new THREE.OctahedronGeometry(0.75, 0);
      const r1 = new THREE.TorusGeometry(1.0, 0.035, 10, 48);
      const r2 = new THREE.TorusGeometry(1.0, 0.035, 10, 48);
      geometries.push(c, r1, r2);
      group.add(new THREE.Mesh(c, cyanMat));
      const m1 = new THREE.Mesh(r1, navyMat);
      m1.rotation.x = 0.8;
      const m2 = new THREE.Mesh(r2, navyMat);
      m2.rotation.y = 0.8;
      group.add(m1, m2);
    } else if (kind === 'mobile') {
      const body = new THREE.BoxGeometry(0.82, 1.45, 0.14);
      const screen = new THREE.BoxGeometry(0.68, 1.2, 0.16);
      geometries.push(body, screen);
      group.add(new THREE.Mesh(body, navyMat), new THREE.Mesh(screen, cyanMat));
    } else if (kind === 'prism') {
      const cone = new THREE.ConeGeometry(0.85, 1.35, 4);
      const ring = new THREE.TorusGeometry(0.95, 0.04, 10, 36);
      geometries.push(cone, ring);
      group.add(new THREE.Mesh(cone, navyMat));
      const mRing = new THREE.Mesh(ring, cyanMat);
      mRing.rotation.x = Math.PI / 2;
      mRing.position.y = -0.35;
      group.add(mRing);
    } else if (kind === 'cloud') {
      const core = new THREE.DodecahedronGeometry(0.74, 0);
      const ring = new THREE.TorusGeometry(1.05, 0.04, 10, 48);
      geometries.push(core, ring);
      group.add(new THREE.Mesh(core, navyMat));
      const halo = new THREE.Mesh(ring, cyanMat);
      halo.rotation.x = 1.35;
      group.add(halo);
    } else {
      const box = new THREE.BoxGeometry(0.96, 0.96, 0.96);
      const frame = new THREE.TorusGeometry(1.05, 0.04, 10, 40);
      geometries.push(box, frame);
      group.add(new THREE.Mesh(box, navyMat));
      const ring = new THREE.Mesh(frame, cyanMat);
      ring.rotation.x = 0.7;
      group.add(ring);
    }

    camera.lookAt(0, 0, 0);

    // On-demand render + hover spin so cards remain fast even with 6 instances
    let rafId = 0;
    let disposed = false;

    const renderOnce = () => {
      if (disposed) return;
      renderer.render(scene, camera);
    };

    const clock = new THREE.Clock();
    const spin = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.1);
      group.rotation.y += dt * (hoveredRef.current ? 2.4 : 0.45);
      group.rotation.x = THREE.MathUtils.damp(group.rotation.x, hoveredRef.current ? 0.35 : 0.18, 5, dt);
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        rafId = window.setTimeout(spin, 140);
      } else {
        rafId = requestAnimationFrame(spin);
      }
    };

    renderOnce();
    if (!isSoftwareGl) {
      rafId = requestAnimationFrame(spin);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(rafId);
      geometries.forEach((g) => g.dispose());
      navyMat.dispose();
      cyanMat.dispose();
      env.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [kind, enabled]);

  return (
    <div
      ref={mountRef}
      className="w-[68px] h-[68px] flex items-center justify-center rounded-2xl bg-[#100c20] border border-[#c4c1ff]/35 shrink-0 overflow-hidden"
      aria-hidden="true"
    />
  );
}
