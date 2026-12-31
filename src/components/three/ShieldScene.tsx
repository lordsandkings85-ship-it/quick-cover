import { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createShieldAssembly, ShieldVariant } from './ShieldModel';
import { createParticleAssembly } from './ParticleField';

export interface ShieldSceneProps {
  variant?: ShieldVariant;
  interactive?: boolean;
  compact?: boolean;
  onContextLost?: () => void;
}

/**
 * Interactive 3D Protection Shield scene built directly on Three.js with
 * THREE.Timer (eliminating the deprecated THREE.Clock warning from R3F).
 */
export default function ShieldScene({
  variant = 'default',
  interactive = false,
  compact = false,
  onContextLost,
}: ShieldSceneProps) {
  const [lost, setLost] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);
  const onLostRef = useRef(onContextLost);
  const interactiveRef = useRef(interactive);

  onLostRef.current = onContextLost;
  interactiveRef.current = interactive;

  useEffect(() => {
    if (lost) onLostRef.current?.();
  }, [lost]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      setLost(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      100,
    );
    camera.position.set(0, 0, compact ? 5.5 : 5.2);

    const ambient = new THREE.AmbientLight('#FFFFFF', 0.95);
    const keyLight = new THREE.DirectionalLight('#FFFFFF', 1.85);
    keyLight.position.set(4, 5, 6);
    const flameLight = new THREE.PointLight('#DA6119', 1.55);
    flameLight.position.set(-4, 2, 4);
    const copperLight = new THREE.PointLight('#AA5B28', 0.95);
    copperLight.position.set(2, -3, 2);
    scene.add(ambient, keyLight, flameLight, copperLight);

    const shield = createShieldAssembly(variant);
    const particles = createParticleAssembly(compact ? 20 : 34);
    scene.add(shield.group, particles.points);

    const timer = new THREE.Timer();
    timer.connect(document);

    const pointer = { x: 0, y: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      if (!interactiveRef.current) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const updateSize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    resizeObserver?.observe(container);

    let inView = true;
    let rafId = 0;
    let disposed = false;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setLost(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, { once: true });

    const renderFrame = (timestamp: number) => {
      if (disposed || !inView) return;
      timer.update(timestamp);
      const elapsed = timer.getElapsed();
      const delta = Math.min(timer.getDelta(), 0.1);
      shield.update(elapsed, delta, interactiveRef.current, pointer);
      particles.update(elapsed);
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (!disposed && inView && !rafId) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries[0]?.isIntersecting ?? true;
              inView = visible;
              if (visible) startLoop();
              else stopLoop();
            },
            { threshold: 0.05 },
          )
        : null;
    io?.observe(container);

    // Render initial frame synchronously so first paint shows the shield immediately
    timer.update();
    renderer.render(scene, camera);
    startLoop();

    return () => {
      disposed = true;
      stopLoop();
      io?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      timer.disconnect();
      timer.dispose();
      shield.dispose();
      particles.dispose();
      ambient.dispose();
      keyLight.dispose();
      flameLight.dispose();
      copperLight.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [variant, compact]);

  if (lost) return null;

  return <div ref={hostRef} className="h-full w-full" />;
}
