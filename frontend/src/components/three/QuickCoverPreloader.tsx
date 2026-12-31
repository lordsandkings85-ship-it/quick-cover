import { useCallback, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export interface QuickCoverPreloaderProps {
  active: boolean;
  skipLabel?: string;
  onComplete: () => void;
}

type RibbonCommand =
  | ['M' | 'L', number, number]
  | ['C', number, number, number, number, number, number]
  | ['Z'];

const SHIELD_RIBBONS: { commands: RibbonCommand[]; color: string; z: number }[] = [
  {
    color: '#DF5C12',
    z: 0,
    commands: [
      ['M', 512, 224],
      ['C', 450, 275, 365, 310, 269, 322],
      ['C', 246, 538, 307, 722, 512, 800],
      ['C', 365, 706, 306, 533, 342, 385],
      ['C', 439, 365, 516, 326, 576, 268],
      ['C', 553, 255, 532, 240, 512, 224],
      ['Z'],
    ],
  },
  {
    color: '#174534',
    z: 0.007,
    commands: [
      ['M', 576, 268],
      ['C', 630, 298, 692, 315, 754, 322],
      ['C', 756, 427, 715, 531, 645, 590],
      ['C', 676, 529, 686, 459, 682, 385],
      ['C', 616, 370, 558, 347, 512, 316],
      ['C', 535, 302, 557, 285, 576, 268],
      ['Z'],
    ],
  },
  {
    color: '#DF5C12',
    z: 0.012,
    commands: [
      ['M', 754, 322],
      ['C', 771, 440, 742, 556, 702, 638],
      ['L', 645, 590],
      ['C', 716, 531, 748, 431, 754, 322],
      ['Z'],
    ],
  },
  {
    color: '#174534',
    z: 0.018,
    commands: [
      ['M', 342, 385],
      ['C', 330, 540, 387, 652, 512, 718],
      ['C', 535, 704, 557, 690, 577, 674],
      ['L', 634, 722],
      ['C', 594, 756, 552, 783, 512, 800],
      ['C', 361, 732, 293, 548, 342, 385],
      ['Z'],
    ],
  },
  {
    color: '#174534',
    z: 0.042,
    commands: [
      ['M', 420, 588],
      ['C', 493, 546, 557, 563, 624, 616],
      ['C', 696, 675, 759, 736, 844, 732],
      ['C', 753, 770, 671, 738, 599, 678],
      ['C', 530, 621, 484, 595, 420, 588],
      ['Z'],
    ],
  },
  {
    color: '#DF5C12',
    z: 0.051,
    commands: [
      ['M', 420, 588],
      ['C', 496, 568, 565, 605, 632, 667],
      ['C', 707, 736, 767, 754, 844, 732],
      ['C', 763, 801, 683, 756, 617, 701],
      ['C', 539, 636, 486, 595, 420, 588],
      ['Z'],
    ],
  },
];

function buildRibbonShape(commands: RibbonCommand[]): THREE.Shape {
  const shape = new THREE.Shape();
  for (const cmd of commands) {
    if (cmd[0] === 'Z') {
      shape.closePath();
    } else if (cmd[0] === 'M') {
      shape.moveTo((cmd[1] - 550) * 0.005, (510 - cmd[2]) * 0.005);
    } else if (cmd[0] === 'L') {
      shape.lineTo((cmd[1] - 550) * 0.005, (510 - cmd[2]) * 0.005);
    } else if (cmd[0] === 'C') {
      shape.bezierCurveTo(
        (cmd[1] - 550) * 0.005,
        (510 - cmd[2]) * 0.005,
        (cmd[3] - 550) * 0.005,
        (510 - cmd[4]) * 0.005,
        (cmd[5] - 550) * 0.005,
        (510 - cmd[6]) * 0.005,
      );
    }
  }
  return shape;
}

/**
 * Native 3D interwoven-ribbon shield preloader using bundled Three.js (THREE.Timer,
 * BokehPass DOF, studio PMREM lighting) and GSAP zoom-through SVG typography mask.
 * Avoids iframe/CDN overhead, handles WebGL failure and prefers-reduced-motion cleanly,
 * and allows instant Skip / Escape dismissal without locking document scrolling.
 */
export default function QuickCoverPreloader({
  active,
  skipLabel = 'Skip intro',
  onComplete,
}: QuickCoverPreloaderProps) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const maskId = `qc-intro-mask-${rawId}`;

  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coverRef = useRef<SVGRectElement>(null);
  const nameRef = useRef<SVGTextElement>(null);
  const maskTextRef = useRef<SVGTextElement>(null);
  const tagRef = useRef<SVGTextElement>(null);
  const msgRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finishedRef = useRef(false);
  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onCompleteRef.current();
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    finishedRef.current = false;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [active, finish]);

  useEffect(() => {
    if (!active) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) {
      finish();
      return undefined;
    }

    let disposed = false;
    let rafId = 0;

    const step = (pct: number, message?: string) => {
      if (fillRef.current) fillRef.current.style.width = `${pct}%`;
      if (message && msgRef.current) msgRef.current.textContent = message;
    };

    const layoutSvgText = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w / 2;
      const cy = h * 0.76;
      const size = Math.min(62, Math.max(26, w / 10));

      for (const el of [nameRef.current, maskTextRef.current]) {
        if (!el) continue;
        el.setAttribute('x', String(cx));
        el.setAttribute('y', String(cy));
        el.style.fontSize = `${size}px`;
      }
      if (tagRef.current) {
        tagRef.current.setAttribute('x', String(cx));
        tagRef.current.setAttribute('y', String(cy + Math.max(24, size * 0.52)));
      }
    };
    layoutSvgText();

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const failsafeTimer = window.setTimeout(() => finish(), 10000);

    // Reduced-motion fast path: quiet static emblem + brand lockup, short dissolve
    if (reducedMotion) {
      step(70, 'Securing your experience...');
      if (nameRef.current) nameRef.current.setAttribute('opacity', '1');
      if (tagRef.current) tagRef.current.setAttribute('opacity', '1');

      const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
      const loadReady =
        document.readyState === 'complete'
          ? Promise.resolve()
          : new Promise<void>((resolve) => window.addEventListener('load', () => resolve(), { once: true }));

      Promise.all([fontsReady, loadReady]).then(() => {
        if (disposed) return;
        step(100);
        if (rootRef.current) {
          gsap.to(rootRef.current, {
            opacity: 0,
            duration: 0.28,
            delay: 0.22,
            ease: 'power2.out',
            onComplete: () => {
              if (!disposed) finish();
            },
          });
        } else {
          finish();
        }
      });

      window.addEventListener('resize', layoutSvgText);
      return () => {
        disposed = true;
        window.clearTimeout(failsafeTimer);
        window.removeEventListener('resize', layoutSvgText);
        if (rootRef.current) gsap.killTweensOf(rootRef.current);
      };
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    } catch {
      finish();
      return () => {
        disposed = true;
        window.clearTimeout(failsafeTimer);
      };
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const scene = new THREE.Scene();

    const bgCanvas = document.createElement('canvas');
    bgCanvas.width = 4;
    bgCanvas.height = 256;
    const bgCtx = bgCanvas.getContext('2d');
    if (bgCtx) {
      const grad = bgCtx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, '#8d918f');
      grad.addColorStop(0.3, '#cfd2d0');
      grad.addColorStop(0.55, '#ffffff');
      grad.addColorStop(1, '#d9dcda');
      bgCtx.fillStyle = grad;
      bgCtx.fillRect(0, 0, 4, 256);
    }
    const bgTexture = new THREE.CanvasTexture(bgCanvas);
    bgTexture.colorSpace = THREE.SRGBColorSpace;
    scene.background = bgTexture;

    const camera = new THREE.PerspectiveCamera(35, Math.max(window.innerWidth, 1) / Math.max(window.innerHeight, 1), 0.1, 60);

    // Procedural studio PBR reflections
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#8f9290');
    const envGeometries: THREE.PlaneGeometry[] = [];
    const envMaterials: THREE.MeshBasicMaterial[] = [];
    const studioPanels: [string, number, number, number, number, number][] = [
      ['#fff2e0', 0, 6, 2, 8, 2],
      ['#EE9862', -7, 1, 3, 2, 6],
      ['#8fb8a4', 7, 2, 1, 2, 6],
      ['#ffffff', 0, 1, 9, 3, 1],
    ];
    for (const [color, x, y, z, pw, ph] of studioPanels) {
      const g = new THREE.PlaneGeometry(pw, ph);
      const m = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
      envGeometries.push(g);
      envMaterials.push(m);
      const mesh = new THREE.Mesh(g, m);
      mesh.position.set(x, y, z);
      mesh.lookAt(0, 0, 0);
      envScene.add(mesh);
    }
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();
    envGeometries.forEach((g) => g.dispose());
    envMaterials.forEach((m) => m.dispose());

    // Interwoven QuickCover ribbon shield traced from brand artwork
    const shield = new THREE.Group();
    const matGreen = new THREE.MeshBasicMaterial({ color: new THREE.Color('#174534'), toneMapped: false });
    const matOrange = new THREE.MeshBasicMaterial({ color: new THREE.Color('#DF5C12'), toneMapped: false });
    const disposableGeometries: THREE.BufferGeometry[] = [];

    for (const part of SHIELD_RIBBONS) {
      const geo = new THREE.ExtrudeGeometry(buildRibbonShape(part.commands), {
        depth: 0.065,
        bevelEnabled: true,
        bevelThickness: 0.009,
        bevelSize: 0.008,
        bevelSegments: 3,
        curveSegments: 48,
      });
      disposableGeometries.push(geo);
      const mesh = new THREE.Mesh(geo, part.color === '#174534' ? matGreen : matOrange);
      mesh.position.set(0, 0, part.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      shield.add(mesh);
    }
    shield.position.set(0, -5, -0.6);
    shield.scale.setScalar(0.88);
    scene.add(shield);

    // GPU-instanced orbital energy rings & atmospheric dust
    const dummy = new THREE.Object3D();
    const ringGeo = new THREE.SphereGeometry(0.018, 16, 12);
    const ringMat = new THREE.MeshBasicMaterial({ color: '#DA6119' });
    disposableGeometries.push(ringGeo);

    const buildRing = (tilt: number) => {
      const inst = new THREE.InstancedMesh(ringGeo, ringMat, 160);
      for (let i = 0; i < 160; i += 1) {
        const angle = (i / 160) * Math.PI * 2;
        dummy.position.set(Math.cos(angle) * 2.1, Math.sin(angle) * 2.1, 0);
        dummy.scale.setScalar(0.15 + i / 160);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      const g = new THREE.Group();
      g.add(inst);
      g.rotation.set(tilt, 0.35, 0);
      g.position.y = 0.3;
      g.scale.setScalar(0.01);
      scene.add(g);
      return g;
    };
    const r1 = buildRing(1.25);
    const r2 = buildRing(-1.1);

    const dustCount = window.innerWidth < 700 ? 120 : 280;
    const dustGeo = new THREE.SphereGeometry(0.012, 10, 8);
    const dustMat = new THREE.MeshBasicMaterial({ color: '#EE9862' });
    disposableGeometries.push(dustGeo);
    const dust = new THREE.InstancedMesh(dustGeo, dustMat, dustCount);
    for (let i = 0; i < dustCount; i += 1) {
      dummy.position.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 8, (Math.random() - 0.6) * 8);
      dummy.scale.setScalar(0.3 + Math.random());
      dummy.updateMatrix();
      dust.setMatrixAt(i, dummy.matrix);
    }
    dust.instanceMatrix.needsUpdate = true;
    scene.add(dust);

    const sun = new THREE.DirectionalLight('#ffe6cc', 1.4);
    sun.position.set(2, 6, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.bias = -0.0005;
    const ambient = new THREE.AmbientLight('#ffffff', 0.3);
    scene.add(sun, ambient);

    // Optional post-processing Bokeh DOF with fallback to direct renderer if restricted
    let composer: EffectComposer | null = null;
    let bokeh: BokehPass | null = null;
    let outputPass: OutputPass | null = null;
    try {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bokeh = new BokehPass(scene, camera, { focus: 9, aperture: 0.0018, maxblur: 0.008 });
      outputPass = new OutputPass();
      composer.addPass(bokeh);
      composer.addPass(outputPass);
    } catch {
      composer?.dispose();
      bokeh?.dispose();
      outputPass?.dispose();
      composer = null;
      bokeh = null;
      outputPass = null;
    }

    const handleResize = () => {
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const dist = 9 * Math.max(1, 0.95 / camera.aspect);
      camera.position.set(0, 0.4, dist);
      camera.lookAt(0, -0.55, 0);
      camera.updateProjectionMatrix();
      if (composer && bokeh) {
        composer.setSize(w, h);
        const uniforms = bokeh.uniforms as Record<string, THREE.IUniform>;
        if (uniforms.focus) uniforms.focus.value = dist;
        if (uniforms.aspect) uniforms.aspect.value = camera.aspect;
      }
      layoutSvgText();
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      if (!disposed) finish();
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, { once: true });

    const timer = new THREE.Timer();
    timer.connect(document);

    const draw = (timestamp: number) => {
      if (disposed) return;
      rafId = window.requestAnimationFrame(draw);
      timer.update(timestamp);
      const t = timer.getElapsed();
      r1.rotation.z = t * 0.5;
      r2.rotation.z = -t * 0.4;
      dust.position.y = Math.sin(t * 0.3) * 0.25;
      shield.rotation.y = Math.sin(t * 0.8) * 0.12;
      if (composer) composer.render();
      else renderer.render(scene, camera);
    };
    rafId = window.requestAnimationFrame(draw);

    step(30);
    const fontsReady = (document.fonts ? document.fonts.ready : Promise.resolve()).then(() =>
      step(65, 'Securing your experience...'),
    );
    const docReady = (
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise<void>((resolve) => window.addEventListener('load', () => resolve(), { once: true }))
    ).then(() => step(88, 'Almost ready...'));
    const ready = Promise.all([fontsReady, docReady]);

    let revealTl: gsap.core.Timeline | null = null;
    const runReveal = () => {
      if (disposed) return;
      step(100);
      const nameEl = nameRef.current;
      const maskEl = maskTextRef.current;
      const coverEl = coverRef.current;
      const tagEl = tagRef.current;
      const statusEl = msgRef.current?.parentElement ?? null;
      if (!nameEl || !maskEl || !coverEl) {
        finish();
        return;
      }

      const fontPx = parseFloat(nameEl.style.fontSize) || 48;
      let cx = window.innerWidth / 2 - fontPx * 1.45;
      let cy = (Number(nameEl.getAttribute('y')) || window.innerHeight * 0.76) - fontPx * 0.35;
      try {
        // Index 2 targets the 'I' inside 'QUICKCOVER' so the zoom cuts straight into the Hero
        const extent = nameEl.getExtentOfChar(2);
        if (extent && extent.width > 0) {
          cx = extent.x + extent.width / 2 - 0.02 * fontPx;
        }
      } catch {
        // Keep calculated geometric center if glyph extent is unavailable
      }

      const zoomState = { s: 1 };
      revealTl = gsap.timeline({
        onComplete: () => {
          if (!disposed) finish();
        },
      });
      if (statusEl) revealTl.to(statusEl, { opacity: 0, duration: 0.38 });
      if (tagEl) revealTl.to(tagEl, { opacity: 0, duration: 0.38 }, '<');
      revealTl
        .to(coverEl, { opacity: 1, duration: 0.6, ease: 'power2.inOut' }, '-=0.12')
        .to([nameEl, canvas], { opacity: 0, duration: 0.6, ease: 'power2.inOut' }, '<')
        .to(
          zoomState,
          {
            s: 260,
            duration: 1.55,
            ease: 'power4.in',
            onUpdate: () => {
              maskEl.setAttribute('transform', `translate(${cx} ${cy}) scale(${zoomState.s}) translate(${-cx} ${-cy})`);
            },
          },
          '-=0.15',
        );
    };

    const introTl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
    introTl
      .to(shield.position, { y: 0.35, duration: 1.05 }, 0)
      .to(shield.scale, { x: 1, y: 1, z: 1, duration: 1.05 }, 0)
      .to([r1.scale, r2.scale], { x: 1, y: 1, z: 1, duration: 0.72 }, 0.4)
      .to(nameRef.current, { opacity: 1, duration: 0.55 }, 0.68)
      .to(tagRef.current, { opacity: 1, duration: 0.48 }, 0.95)
      .add(() => {
        introTl.pause();
        ready.then(runReveal);
      }, 2.1);

    return () => {
      disposed = true;
      window.clearTimeout(failsafeTimer);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      introTl.kill();
      revealTl?.kill();
      timer.disconnect();
      timer.dispose();
      disposableGeometries.forEach((g) => g.dispose());
      matGreen.dispose();
      matOrange.dispose();
      ringMat.dispose();
      dustMat.dispose();
      bgTexture.dispose();
      envRT.dispose();
      sun.dispose();
      ambient.dispose();
      bokeh?.dispose();
      outputPass?.dispose();
      composer?.dispose();
      renderer.dispose();
    };
  }, [active, finish]);

  if (!active || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={rootRef}
      role="region"
      aria-label="QuickCover welcome intro"
      className="fixed inset-0 z-[95] overflow-hidden bg-[#d9dcda] overscroll-none touch-none select-none"
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />

      <svg aria-hidden="true" className="pointer-events-none fixed inset-0 h-full w-full">
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <rect width="100%" height="100%" fill="#ffffff" />
            <text
              ref={maskTextRef}
              fill="#000000"
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 800,
                letterSpacing: '0.08em',
                textAnchor: 'middle',
              }}
            >
              QUICKCOVER
            </text>
          </mask>
        </defs>
        <rect ref={coverRef} width="100%" height="100%" fill="#072B1C" mask={`url(#${maskId})`} opacity="0" />
        <text
          ref={nameRef}
          fill="#072B1C"
          opacity="0"
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontWeight: 800,
            letterSpacing: '0.08em',
            textAnchor: 'middle',
          }}
        >
          QUICKCOVER
        </text>
        <text
          ref={tagRef}
          fill="#AA5B28"
          opacity="0"
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontWeight: 500,
            fontSize: '15px',
            textAnchor: 'middle',
          }}
        >
          Protection with purpose.
        </text>
      </svg>

      <div
        role="status"
        aria-live="polite"
        className="fixed inset-x-0 bottom-[max(1.5rem,5%)] text-center text-[13px] font-medium text-[#072B1C]"
      >
        <span ref={msgRef}>Preparing your protection...</span>
        <div className="mx-auto mt-2 h-[2px] w-44 overflow-hidden bg-[#072B1C]/15">
          <div
            ref={fillRef}
            className="h-full w-0 transition-[width] duration-300"
            style={{ background: 'linear-gradient(90deg, #AA5B28, #DA6119, #EE9862)' }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={finish}
        className="fixed right-6 top-6 inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-[#072B1C]/25 bg-[#F7F8F5]/90 px-4 font-display text-xs font-semibold text-[#072B1C] transition-colors hover:border-[#DA6119] hover:text-[#DA6119] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DA6119]"
      >
        {skipLabel}
      </button>
    </div>,
    document.body,
  );
}
