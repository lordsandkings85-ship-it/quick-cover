import { useState, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { ShieldModel } from './ShieldModel';
import { ParticleField } from './ParticleField';

export interface ShieldSceneProps {
  variant?: 'default' | 'rings' | 'document' | 'success';
  interactive?: boolean;
  compact?: boolean;
  onContextLost?: () => void;
}

export default function ShieldScene({
  variant = 'default',
  interactive = false,
  compact = false,
  onContextLost,
}: ShieldSceneProps) {
  const [lost, setLost] = useState(false);
  const [inView, setInView] = useState(true);
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (lost) onContextLost?.();
  }, [lost, onContextLost]);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (lost) return null;

  return (
    <div ref={hostRef} className="h-full w-full">
      <Canvas
        frameloop={inView ? 'always' : 'never'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, compact ? 5.5 : 5.2], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        onCreated={({ gl }) => {
          const handleLost = (e: Event) => {
            e.preventDefault();
            setLost(true);
          };
          gl.domElement.addEventListener('webglcontextlost', handleLost, { once: true });
        }}
      >
        <ambientLight intensity={0.95} />
        <directionalLight position={[4, 5, 6]} intensity={1.85} color="#FFFFFF" />
        <pointLight position={[-4, 2, 4]} intensity={1.55} color="#DA6119" />
        <pointLight position={[2, -3, 2]} intensity={0.95} color="#AA5B28" />
        <ShieldModel variant={variant} interactive={interactive} />
        <ParticleField count={compact ? 20 : 34} />
      </Canvas>
    </div>
  );
}
