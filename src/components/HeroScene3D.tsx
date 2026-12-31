import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import fallback3dRender from '../assets/images/portfolio_3d_render_1798733037433.jpg';

interface HeroScene3DProps {
  className?: string;
}

/**
 * Interactive Three.js WebGL centerpiece for GEN DESIGNS hero.
 * Features a dark obsidian sculptural torus-knot, orbiting brushed-chrome rings,
 * precision faceted satellites, and electric neon-green rim lighting.
 * Automatically falls back to a crisp CSS/SVG 3D graphic if WebGL is unavailable.
 */
export function HeroScene3D({ className = '' }: HeroScene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 520;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 7.6);

    // Lighting — obsidian studio key + neon green rim lights
    const ambient = new THREE.AmbientLight(0xd9e6de, 0.48);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(5, 6, 5);
    scene.add(keyLight);

    const neonRimLeft = new THREE.PointLight(0x2eff66, 26, 18, 1.5);
    neonRimLeft.position.set(-4.2, -1.8, 3.2);
    scene.add(neonRimLeft);

    const neonRimTop = new THREE.PointLight(0x52ff88, 18, 16, 1.5);
    neonRimTop.position.set(3.2, 3.6, 1.8);
    scene.add(neonRimTop);

    const coolBackLight = new THREE.DirectionalLight(0xbcd8cb, 1.2);
    coolBackLight.position.set(-4, 2, -5);
    scene.add(coolBackLight);

    // Master sculpture group for parallax & rotation
    const group = new THREE.Group();
    scene.add(group);

    // Central glossy obsidian torus knot
    const knotGeo = new THREE.TorusKnotGeometry(1.38, 0.36, 160, 28, 2, 3);
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: 0x0d120f,
      metalness: 0.9,
      roughness: 0.14,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      reflectivity: 1,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    group.add(knotMesh);

    // Subtle glowing wireframe overlay around the knot for precision vector feel
    const knotWireGeo = new THREE.TorusKnotGeometry(1.42, 0.37, 72, 12, 2, 3);
    const knotWireMat = new THREE.MeshBasicMaterial({
      color: 0x2eff66,
      wireframe: true,
      transparent: true,
      opacity: 0.1,
    });
    const knotWire = new THREE.Mesh(knotWireGeo, knotWireMat);
    group.add(knotWire);

    // Outer orbiting brushed-titanium precision ring
    const ring1Geo = new THREE.TorusGeometry(2.55, 0.022, 16, 120);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0x9aa89f,
      metalness: 0.95,
      roughness: 0.22,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.12;
    group.add(ring1);

    // Secondary neon-green accent orbit arc
    const ring2Geo = new THREE.TorusGeometry(2.92, 0.015, 16, 120);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0x2eff66,
      transparent: true,
      opacity: 0.72,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.z = Math.PI * 0.18;
    group.add(ring2);

    // Floating faceted chrome polyhedra (design primitives)
    const polyMat = new THREE.MeshStandardMaterial({
      color: 0xc8d4cc,
      metalness: 0.94,
      roughness: 0.16,
      flatShading: true,
    });
    const satellites: { mesh: THREE.Mesh; radius: number; speed: number; offset: number; yAmp: number }[] = [
      { mesh: new THREE.Mesh(new THREE.OctahedronGeometry(0.24), polyMat), radius: 2.55, speed: 0.55, offset: 0, yAmp: 0.45 },
      { mesh: new THREE.Mesh(new THREE.IcosahedronGeometry(0.19), polyMat), radius: 2.95, speed: -0.4, offset: 2.1, yAmp: 0.65 },
      { mesh: new THREE.Mesh(new THREE.TetrahedronGeometry(0.2), polyMat), radius: 2.35, speed: 0.68, offset: 4.2, yAmp: 0.5 },
    ];
    satellites.forEach((s) => group.add(s.mesh));

    // Tiny subtle neon green glowing node markers along the orbit
    const nodeGeo = new THREE.SphereGeometry(0.055, 14, 14);
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0x52ff88 });
    const nodes: { mesh: THREE.Mesh; angle: number }[] = [];
    for (let i = 0; i < 4; i++) {
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      nodes.push({ mesh: node, angle: (i * Math.PI) / 2 });
      ring2.add(node);
    }
    nodes.forEach(({ mesh, angle }) => {
      mesh.position.set(Math.cos(angle) * 2.92, Math.sin(angle) * 2.92, 0);
    });

    // Subtle pointer parallax
    const targetRot = { x: 0, y: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
      targetRot.y = nx * 0.65;
      targetRot.x = ny * 0.45;
    };

    const handlePointerLeave = () => {
      targetRot.x = 0;
      targetRot.y = 0;
    };

    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerleave', handlePointerLeave);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const elapsed = clock.getElapsedTime();

      if (!prefersReduced) {
        knotMesh.rotation.y = elapsed * 0.28;
        knotMesh.rotation.x = Math.sin(elapsed * 0.22) * 0.22;
        knotWire.rotation.copy(knotMesh.rotation);

        ring1.rotation.z = elapsed * 0.16;
        ring2.rotation.z = Math.PI * 0.18 - elapsed * 0.12;

        satellites.forEach((sat, idx) => {
          const a = elapsed * sat.speed + sat.offset;
          sat.mesh.position.set(
            Math.cos(a) * sat.radius,
            Math.sin(a * 1.4 + idx) * sat.yAmp,
            Math.sin(a) * (sat.radius * 0.65)
          );
          sat.mesh.rotation.x = elapsed * (0.6 + idx * 0.15);
          sat.mesh.rotation.y = elapsed * (0.5 + idx * 0.12);
        });
      }

      group.rotation.y += (targetRot.y - group.rotation.y) * 0.06;
      group.rotation.x += (targetRot.x - group.rotation.x) * 0.06;

      renderer.render(scene, camera);
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      knotGeo.dispose();
      knotMat.dispose();
      knotWireGeo.dispose();
      knotWireMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      polyMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      satellites.forEach((s) => s.mesh.geometry.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-3xl glass-panel gloss-sheen ${className}`}
    >
      {/* Subtle studio ambient radial glow behind the 3D sculpture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 38% 58%, rgba(46, 255, 102, 0.14), transparent 52%), radial-gradient(circle at 75% 24%, rgba(255, 255, 255, 0.06), transparent 44%)',
        }}
      />

      {/* Subtle architectural grid lines */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 neon-grid-bg opacity-45" />

      {webglFailed ? (
        <div className="relative z-10 flex h-full w-full items-center justify-center p-8">
          <img
            src={fallback3dRender}
            alt="3D obsidian glass sculpture with neon green rim lighting"
            referrerPolicy="no-referrer"
            className="h-full w-full rounded-2xl object-cover"
          />
        </div>
      ) : (
        <div ref={mountRef} className="relative z-10 h-full w-full min-h-[360px] lg:min-h-[500px]" />
      )}

      {/* Quiet unboxed corner caption */}
      <div className="pointer-events-none absolute bottom-5 left-6 right-6 z-20 flex items-center justify-between text-[12px] text-[#98A49C] font-mono tabular-nums">
        <span>Interactive 3D Sculpture</span>
        <span>Drag Cursor to Tilt</span>
      </div>
    </div>
  );
}
