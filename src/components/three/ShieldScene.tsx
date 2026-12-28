import { useState, useEffect } from 'react';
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

  useEffect(() => {
    if (lost) onContextLost?.();
  }, [lost, onContextLost]);

  if (lost) return null;

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, compact ? 4.8 : 4.2], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      onCreated={({ gl }) => {
        const handleLost = (e: Event) => {
          e.preventDefault();
          setLost(true);
        };
        gl.domElement.addEventListener('webglcontextlost', handleLost, { once: true });
      }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 5, 5]} intensity={1.7} color="#FFF8DC" />
      <pointLight position={[-4, 2, 3]} intensity={1.3} color="#FFBB00" />
      <pointLight position={[0, -3, -2]} intensity={0.6} color="#38BDF8" />
      <ShieldModel variant={variant} interactive={interactive} />
      <ParticleField count={compact ? 22 : 42} />
    </Canvas>
  );
}
