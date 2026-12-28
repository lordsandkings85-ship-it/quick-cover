import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ShieldModelProps {
  variant?: 'default' | 'rings' | 'document' | 'success';
  interactive?: boolean;
}

export function ShieldModel({ variant = 'default', interactive = false }: ShieldModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const sweepRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const { outerGeometry, innerGeometry } = useMemo(() => {
    const createShieldShape = (scale: number) => {
      const s = new THREE.Shape();
      s.moveTo(0, 1.35 * scale);
      s.bezierCurveTo(0.55 * scale, 1.3 * scale, 0.95 * scale, 1.05 * scale, 1.08 * scale, 0.85 * scale);
      s.bezierCurveTo(1.12 * scale, 0.05 * scale, 0.78 * scale, -0.82 * scale, 0, -1.4 * scale);
      s.bezierCurveTo(-0.78 * scale, -0.82 * scale, -1.12 * scale, 0.05 * scale, -1.08 * scale, 0.85 * scale);
      s.bezierCurveTo(-0.95 * scale, 1.05 * scale, -0.55 * scale, 1.3 * scale, 0, 1.35 * scale);
      return s;
    };

    const outer = new THREE.ExtrudeGeometry(createShieldShape(1), {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.07,
      bevelSegments: 5,
      curveSegments: 24,
    });
    outer.center();

    const inner = new THREE.ExtrudeGeometry(createShieldShape(0.76), {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 3,
      curveSegments: 20,
    });
    inner.center();

    return { outerGeometry: outer, innerGeometry: inner };
  }, []);

  useEffect(() => {
    return () => {
      outerGeometry.dispose();
      innerGeometry.dispose();
    };
  }, [outerGeometry, innerGeometry]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 1.4) * 0.08;
      if (interactive) {
        const targetY = Math.sin(t * 0.55) * 0.35 + state.pointer.x * 0.38;
        const targetX = -state.pointer.y * 0.2;
        groupRef.current.rotation.y += (targetY - groupRef.current.rotation.y) * Math.min(1, delta * 4);
        groupRef.current.rotation.x += (targetX - groupRef.current.rotation.x) * Math.min(1, delta * 4);
      } else {
        groupRef.current.rotation.y = Math.sin(t * 0.9) * 0.42;
        groupRef.current.rotation.x = Math.cos(t * 0.6) * 0.06;
      }
    }
    if (sweepRef.current) {
      const cycle = (t % 2.5) / 2.5;
      sweepRef.current.position.x = -1.6 + cycle * 3.2;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.65;
    }
  });

  return (
    <group ref={groupRef} scale={1.08}>
      <mesh geometry={outerGeometry} castShadow receiveShadow>
        <meshStandardMaterial
          color="#FFBB00"
          metalness={0.86}
          roughness={0.22}
          emissive="#8a5a00"
          emissiveIntensity={0.2}
        />
      </mesh>

      <mesh geometry={innerGeometry} position={[0, 0, 0.17]}>
        <meshStandardMaterial
          color="#0F172A"
          metalness={0.55}
          roughness={0.28}
        />
      </mesh>

      {/* Center emblem */}
      {variant === 'success' ? (
        <group position={[-0.08, -0.05, 0.25]}>
          <mesh rotation={[0, 0, -Math.PI / 4]} position={[-0.14, -0.04, 0]}>
            <boxGeometry args={[0.32, 0.09, 0.05]} />
            <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={0.45} metalness={0.3} roughness={0.3} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 4]} position={[0.16, 0.1, 0]}>
            <boxGeometry args={[0.62, 0.09, 0.05]} />
            <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={0.45} metalness={0.3} roughness={0.3} />
          </mesh>
        </group>
      ) : (
        <mesh position={[0, 0, 0.24]}>
          <octahedronGeometry args={[0.34, 0]} />
          <meshStandardMaterial
            color="#FFD54F"
            metalness={0.9}
            roughness={0.14}
            emissive="#FFBB00"
            emissiveIntensity={0.35}
          />
        </mesh>
      )}

      {/* Subtle light-sweep highlight strip */}
      <mesh ref={sweepRef} position={[-1.4, 0, 0.26]} rotation={[0, 0, -0.35]}>
        <planeGeometry args={[0.28, 2.8]} />
        <meshBasicMaterial color="#FFF4CC" transparent opacity={0.18} depthWrite={false} />
      </mesh>

      {/* Optional calculation rings */}
      {variant === 'rings' && (
        <mesh ref={ringRef} rotation={[Math.PI / 2.6, 0, 0]}>
          <torusGeometry args={[1.65, 0.032, 12, 64]} />
          <meshStandardMaterial color="#FFBB00" metalness={0.8} roughness={0.25} emissive="#FFBB00" emissiveIntensity={0.25} />
        </mesh>
      )}

      {/* Optional floating document slab for policy/claim processing */}
      {variant === 'document' && (
        <mesh position={[1.15, -0.4, 0.35]} rotation={[0.1, -0.3, 0.18]}>
          <boxGeometry args={[0.62, 0.82, 0.05]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.4} metalness={0.1} />
        </mesh>
      )}
    </group>
  );
}
