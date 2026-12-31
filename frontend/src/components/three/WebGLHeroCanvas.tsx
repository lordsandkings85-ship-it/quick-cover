import { useEffect, useRef, useState } from 'react';
import { useUiStore } from '../../lib/uiStore';

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

/**
 * Theme-adaptive interactive WebGL shader:
 * - Light: Mineral alabaster-sage (#F7F8F5) field traced by warm Terracotta Copper (#AA5B28) & Flame (#DA6119) contours
 * - Dark:  Heritage Evergreen (#072B1C / #041910) field crossed by glowing #DA6119 Flame & #AA5B28 Copper contours
 */
const FRAGMENT_SHADER = `
  precision mediump float;
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_scroll;
  uniform float u_dark;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    vec2 mouseOffset = (u_mouse - 0.5) * vec2(aspect, 1.0) * 0.24;
    float t = u_time * 0.12;
    vec2 q = p - mouseOffset + vec2(0.0, u_scroll * 0.18);

    float n1 = fbm(q * 1.9 + vec2(t, -t * 0.6));
    float n2 = fbm(q * 2.8 - vec2(t * 0.4, n1 * 1.25));

    // Sculptural protective form: a soft folded shell contour on the right of the hero
    vec2 formCenter = vec2(0.34, 0.04) - mouseOffset * 0.35;
    float d = length((p - formCenter) * vec2(0.85, 1.05));
    float shell = smoothstep(0.68, 0.12, d + n2 * 0.16);
    float contour = abs(fract((n2 + shell * 0.35) * 4.5) - 0.5);
    float ribbon = smoothstep(0.042, 0.0, contour);
    float softWave = smoothstep(0.32, 0.0, abs(n1 - 0.54));

    float spot = exp(-d * 1.65);
    float vignette = smoothstep(1.35, 0.25, length(p * vec2(0.85, 1.0)));

    vec3 flame = vec3(0.855, 0.380, 0.098);        // #DA6119
    vec3 copper = vec3(0.667, 0.357, 0.157);       // #AA5B28
    vec3 lightFlame = vec3(0.945, 0.569, 0.349);   // soft luminous copper tint

    // Light palette (#F7F8F5 mineral ivory -> #FDF2EC terracotta wash + fine copper contours)
    vec3 lightBase = vec3(0.969, 0.973, 0.961);
    vec3 lightTint = vec3(0.992, 0.949, 0.925);
    vec3 lightCol = mix(lightBase, lightTint, clamp((1.0 - uv.y) * 0.25 + n1 * 0.18 + spot * 0.34, 0.0, 1.0));
    lightCol = mix(lightCol, vec3(1.0), spot * 0.18);
    lightCol = mix(lightCol, copper, ribbon * (0.055 + spot * 0.085) + shell * 0.032);
    lightCol = mix(lightBase, lightCol, smoothstep(0.0, 0.12, uv.y));

    // Dark palette (#041910 -> #072B1C Deep Heritage Evergreen with #AA5B28 & #DA6119 contours)
    vec3 evergreenDeep = vec3(0.016, 0.098, 0.063);  // #041910
    vec3 evergreen = vec3(0.027, 0.169, 0.110);      // #072B1C
    vec3 darkCol = mix(evergreenDeep, evergreen, clamp(uv.y * 0.45 + n1 * 0.42 + shell * 0.25, 0.0, 1.0));
    darkCol += copper * softWave * (0.10 + spot * 0.18);
    darkCol += mix(copper, flame, spot) * ribbon * (0.14 + spot * 0.36);
    darkCol += lightFlame * spot * 0.075;
    darkCol *= mix(0.78, 1.0, vignette);
    darkCol = mix(evergreenDeep, darkCol, smoothstep(0.0, 0.16, uv.y));

    vec3 col = mix(lightCol, darkCol, u_dark);

    // Subtle film grain to prevent gradient banding
    float grain = (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.012;
    col += grain;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Full-bleed interactive GLSL WebGL hero background rendering the Heritage Evergreen
 * & Terracotta architectural contour field. Falls back gracefully to a static CSS
 * field when WebGL is unavailable or reduced motion is enabled.
 */
export function WebGLHeroCanvas({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useUiStore((s) => s.theme);
  const targetDarkRef = useRef(theme === 'dark' ? 1 : 0);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    targetDarkRef.current = theme === 'dark' ? 1 : 0;
  }, [theme]);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) {
      setFallback(true);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) {
      setFallback(true);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      setFallback(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setFallback(true);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallback(true);
      return;
    }

    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'u_resolution');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uScroll = gl.getUniformLocation(program, 'u_scroll');
    const uDark = gl.getUniformLocation(program, 'u_dark');

    const pointer = { x: 0.65, y: 0.5, tx: 0.65, ty: 0.5 };
    let scrollNorm = 0;
    let darkMix = targetDarkRef.current;
    let inView = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.tx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      pointer.ty = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
    };

    const onScroll = () => {
      scrollNorm = Math.min(1, window.scrollY / Math.max(window.innerHeight, 1));
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (entry) inView = entry.isIntersecting;
            },
            { threshold: 0.02 },
          )
        : null;
    observer?.observe(canvas);

    resize();
    onScroll();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    canvas.addEventListener('webglcontextlost', onContextLost);

    let raf = 0;
    const start = performance.now();

    const render = (now: number) => {
      if (inView) {
        pointer.x += (pointer.tx - pointer.x) * 0.06;
        pointer.y += (pointer.ty - pointer.y) * 0.06;
        darkMix += (targetDarkRef.current - darkMix) * 0.09;

        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, (now - start) / 1000);
        gl.uniform2f(uMouse, pointer.x, pointer.y);
        gl.uniform1f(uScroll, scrollNorm);
        gl.uniform1f(uDark, darkMix);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      raf = window.requestAnimationFrame(render);
    };

    raf = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          theme === 'dark'
            ? 'bg-[radial-gradient(ellipse_at_72%_45%,rgba(218,97,25,0.24),transparent_58%),linear-gradient(145deg,#041910_0%,#072B1C_62%,#041910_100%)]'
            : 'bg-[radial-gradient(ellipse_at_72%_45%,rgba(218,97,25,0.16),transparent_56%),linear-gradient(145deg,#F7F8F5_0%,#FDF2EC_62%,#F7F8F5_100%)]'
        } ${className}`}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
