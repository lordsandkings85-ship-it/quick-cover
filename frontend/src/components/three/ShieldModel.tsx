import * as THREE from 'three';

export type ShieldVariant = 'default' | 'rings' | 'document' | 'success';

export interface ShieldAssembly {
  group: THREE.Group;
  update: (elapsed: number, delta: number, interactive: boolean, pointer: { x: number; y: number }) => void;
  dispose: () => void;
}

function createShieldShape(scale: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 1.35 * scale);
  s.bezierCurveTo(0.55 * scale, 1.3 * scale, 0.95 * scale, 1.05 * scale, 1.08 * scale, 0.85 * scale);
  s.bezierCurveTo(1.12 * scale, 0.05 * scale, 0.78 * scale, -0.82 * scale, 0, -1.4 * scale);
  s.bezierCurveTo(-0.78 * scale, -0.82 * scale, -1.12 * scale, 0.05 * scale, -1.08 * scale, 0.85 * scale);
  s.bezierCurveTo(-0.95 * scale, 1.05 * scale, -0.55 * scale, 1.3 * scale, 0, 1.35 * scale);
  return s;
}

/**
 * Builds the Hero / Loader 3D Heritage Evergreen & Terracotta shield mesh assembly
 * without relying on deprecated THREE.Clock instances.
 */
export function createShieldAssembly(variant: ShieldVariant = 'default'): ShieldAssembly {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const track = <T extends THREE.BufferGeometry | THREE.Material>(item: T): T => {
    if (item instanceof THREE.BufferGeometry) geometries.push(item);
    else materials.push(item);
    return item;
  };

  const outerGeometry = track(
    new THREE.ExtrudeGeometry(createShieldShape(1), {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.07,
      bevelSegments: 5,
      curveSegments: 24,
    }),
  );
  outerGeometry.center();

  const outerMaterial = track(
    new THREE.MeshStandardMaterial({
      color: '#DA6119',
      metalness: 0.58,
      roughness: 0.24,
      emissive: '#AA5B28',
      emissiveIntensity: 0.24,
    }),
  );

  const outerMesh = new THREE.Mesh(outerGeometry, outerMaterial);
  outerMesh.castShadow = true;
  outerMesh.receiveShadow = true;
  group.add(outerMesh);

  const innerGeometry = track(
    new THREE.ExtrudeGeometry(createShieldShape(0.76), {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 3,
      curveSegments: 20,
    }),
  );
  innerGeometry.center();

  const innerMaterial = track(
    new THREE.MeshStandardMaterial({
      color: '#072B1C',
      metalness: 0.48,
      roughness: 0.30,
    }),
  );

  const innerMesh = new THREE.Mesh(innerGeometry, innerMaterial);
  innerMesh.position.set(0, 0, 0.17);
  group.add(innerMesh);

  if (variant === 'success') {
    const emblemGroup = new THREE.Group();
    emblemGroup.position.set(-0.08, -0.05, 0.25);

    const checkMat = track(
      new THREE.MeshStandardMaterial({
        color: '#158059',
        emissive: '#158059',
        emissiveIntensity: 0.45,
        metalness: 0.3,
        roughness: 0.3,
      }),
    );

    const shortArm = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.09, 0.05)), checkMat);
    shortArm.position.set(-0.14, -0.04, 0);
    shortArm.rotation.z = -Math.PI / 4;

    const longArm = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.09, 0.05)), checkMat);
    longArm.position.set(0.16, 0.1, 0);
    longArm.rotation.z = Math.PI / 4;

    emblemGroup.add(shortArm, longArm);
    group.add(emblemGroup);
  } else {
    const gemGeo = track(new THREE.OctahedronGeometry(0.32, 0));
    const gemMat = track(
      new THREE.MeshStandardMaterial({
        color: '#FDF2EC',
        metalness: 0.52,
        roughness: 0.16,
        emissive: '#DA6119',
        emissiveIntensity: 0.35,
      }),
    );
    const gemMesh = new THREE.Mesh(gemGeo, gemMat);
    gemMesh.position.set(0, 0, 0.24);
    group.add(gemMesh);
  }

  const haloGeo = track(new THREE.TorusGeometry(1.42, 0.016, 12, 72));
  const haloMat = track(
    new THREE.MeshStandardMaterial({
      color: '#AA5B28',
      metalness: 0.55,
      roughness: 0.26,
      emissive: '#DA6119',
      emissiveIntensity: 0.22,
    }),
  );
  const halo = new THREE.Mesh(haloGeo, haloMat);
  halo.position.set(0, 0, -0.18);
  halo.rotation.set(Math.PI / 2.9, 0.25, 0);
  group.add(halo);

  let ring: THREE.Mesh | null = null;
  if (variant === 'rings') {
    const ringGeo = track(new THREE.TorusGeometry(1.65, 0.032, 12, 64));
    const ringMat = track(
      new THREE.MeshStandardMaterial({
        color: '#DA6119',
        metalness: 0.5,
        roughness: 0.26,
        emissive: '#AA5B28',
        emissiveIntensity: 0.28,
      }),
    );
    ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.6;
    group.add(ring);
  }

  if (variant === 'document') {
    const docGeo = track(new THREE.BoxGeometry(0.62, 0.82, 0.05));
    const docMat = track(new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.4, metalness: 0.1 }));
    const docMesh = new THREE.Mesh(docGeo, docMat);
    docMesh.position.set(1.15, -0.4, 0.35);
    docMesh.rotation.set(0.1, -0.3, 0.18);
    group.add(docMesh);
  }

  return {
    group,
    update: (elapsed, delta, interactive, pointer) => {
      group.position.y = Math.sin(elapsed * 1.4) * 0.08;
      if (interactive) {
        const targetY = Math.sin(elapsed * 0.55) * 0.35 + pointer.x * 0.38;
        const targetX = -pointer.y * 0.2;
        group.rotation.y += (targetY - group.rotation.y) * Math.min(1, delta * 4);
        group.rotation.x += (targetX - group.rotation.x) * Math.min(1, delta * 4);
      } else {
        group.rotation.y = Math.sin(elapsed * 0.9) * 0.42;
        group.rotation.x = Math.cos(elapsed * 0.6) * 0.06;
      }
      halo.rotation.z = elapsed * 0.22;
      halo.rotation.x = Math.PI / 2.9 + Math.sin(elapsed * 0.5) * 0.08;
      if (ring) {
        ring.rotation.z += delta * 0.65;
      }
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
