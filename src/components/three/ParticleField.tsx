import * as THREE from 'three';

export interface ParticleAssembly {
  points: THREE.Points;
  update: (elapsed: number) => void;
  dispose: () => void;
}

/**
 * Builds the subtle terracotta orbital particle halo around the 3D shield.
 */
export function createParticleAssembly(count = 36): ParticleAssembly {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2;
    const radius = 2.05 + ((i * 73) % 100) / 90;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = (((i * 37) % 100) / 50 - 1) * 1.75;
    positions[i * 3 + 2] = Math.sin(angle) * radius * 0.55;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,249,246,1)');
    grad.addColorStop(0.45, 'rgba(218,97,25,0.75)');
    grad.addColorStop(1, 'rgba(170,91,40,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const sprite = new THREE.CanvasTexture(canvas);

  const material = new THREE.PointsMaterial({
    color: '#da6119',
    map: sprite,
    size: 0.14,
    transparent: true,
    opacity: 0.7,
    sizeAttenuation: true,
    depthWrite: false,
  });

  const points = new THREE.Points(geometry, material);

  return {
    points,
    update: (elapsed) => {
      points.rotation.y = elapsed * 0.12;
      points.position.y = Math.sin(elapsed * 0.8) * 0.06;
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
      sprite.dispose();
    },
  };
}
