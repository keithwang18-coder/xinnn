import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { randomRange, getSpherePoint } from '../utils';

interface TreeSystemProps {
  count: number;
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  getTreePos: (i: number) => THREE.Vector3;
  getColor?: (i: number) => THREE.Color;
  mode: 'TREE' | 'EXPLODE';
  lookAtCamera?: boolean;
}

export const TreeSystem: React.FC<TreeSystemProps> = ({ 
  count, 
  geometry, 
  material, 
  getTreePos, 
  getColor, 
  mode,
  lookAtCamera 
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  // Static data for each instance
  const data = useMemo(() => {
    return Array.from({ length: count }).map((_, i) => ({
      treePos: getTreePos(i),
      explodePos: getSpherePoint(20),
      scale: randomRange(0.02, 0.08),
      speed: randomRange(0.2, 1.0),
      rotSpeed: new THREE.Euler(
        Math.random() * 0.2,
        Math.random() * 0.1,
        0
      ),
      phase: Math.random() * Math.PI * 2
    }));
  }, [count, getTreePos]);

  // Set initial colors once
  useLayoutEffect(() => {
    if (!meshRef.current) return;
    const mesh = meshRef.current;
    
    for (let i = 0; i < count; i++) {
      const color = getColor ? getColor(i) : new THREE.Color(0xffffff);
      mesh.setColorAt(i, color);
    }
    mesh.instanceColor!.needsUpdate = true;
  }, [count, getColor]);

  // Animation loop
  // We use a ref to track current progress to smooth it out
  const progressRef = useRef(0);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const mesh = meshRef.current;
    const time = state.clock.getElapsedTime();

    // Lerp progress based on mode
    const target = mode === 'EXPLODE' ? 1 : 0;
    progressRef.current += (target - progressRef.current) * 2.5 * delta;
    const t = progressRef.current;

    for (let i = 0; i < count; i++) {
      const d = data[i];
      
      // Interpolate position
      dummy.position.lerpVectors(d.treePos, d.explodePos, t);
      
      // Add floating motion
      dummy.position.y += Math.sin(time * d.speed + i) * 0.05;
      
      // Rotation
      if (lookAtCamera) {
        dummy.lookAt(state.camera.position);
        dummy.rotateZ(time * d.speed);
      } else {
        dummy.rotation.set(
            time * d.rotSpeed.x, 
            time * d.rotSpeed.y, 
            0
        );
      }

      // Scale pulse
      let s = d.scale * (1 - t * 0.3); // Shrink slightly when exploded
      
      // Optional extra pulse for some variety
      // if (!lookAtCamera) s *= (1 + 0.2 * Math.sin(time * 3 + d.phase));

      dummy.scale.setScalar(s);
      
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh 
      ref={meshRef} 
      args={[geometry, material, count]} 
      frustumCulled={false} // Prevent culling when exploded
    />
  );
};