import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeSystem } from './TreeSystem';
import { CustomSparkles } from './CustomSparkles';
import { CONFIG } from '../constants';
import { getConePoint, getSpiralPoint } from '../utils';

interface MagicTreeProps {
  mode: 'TREE' | 'EXPLODE';
}

export const MagicTree: React.FC<MagicTreeProps> = ({ mode }) => {
  const groupRef = useRef<THREE.Group>(null);

  // Rotate entire tree slowly
  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.1;
    }
  });

  // --- Geometries & Materials ---
  const leafGeo = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
  const leafMat = useMemo(() => new THREE.MeshStandardMaterial({
    roughness: 0.4,
    metalness: 0.6,
    color: '#FFB6C1',
    emissive: CONFIG.colors.warmRose,
    emissiveIntensity: 0.3
  }), []);

  const gemGeo = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const gemMat = useMemo(() => new THREE.MeshStandardMaterial({
    roughness: 0.1,
    metalness: 0.9,
    emissive: CONFIG.colors.champagne,
    emissiveIntensity: 0.5
  }), []);

  const ribbonGeo = useMemo(() => {
    const starShape = new THREE.Shape();
    const pts = 5;
    for (let i = 0; i < pts * 2; i++) {
      const r = i % 2 === 0 ? 1 : 0.4;
      const a = (i / (pts * 2)) * Math.PI * 2;
      i === 0 ? starShape.moveTo(Math.cos(a)*r, Math.sin(a)*r) : starShape.lineTo(Math.cos(a)*r, Math.sin(a)*r);
    }
    return new THREE.ShapeGeometry(starShape);
  }, []);
  const ribbonMat = useMemo(() => new THREE.MeshBasicMaterial({ 
    color: CONFIG.colors.champagne, 
    side: THREE.DoubleSide 
  }), []);

  // --- Top Star ---
  const starRef = useRef<THREE.Mesh>(null);
  const starGeo = useMemo(() => {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 0.8 : 0.4;
      const a = (i / 10) * Math.PI * 2;
      i === 0 ? s.moveTo(Math.cos(a)*r, Math.sin(a)*r) : s.lineTo(Math.cos(a)*r, Math.sin(a)*r);
    }
    return new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 2 });
  }, []);
  const starMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: CONFIG.colors.warmYellow,
    emissive: CONFIG.colors.warmYellow,
    emissiveIntensity: 2.0
  }), []);

  useFrame(({ clock }) => {
    if (starRef.current) {
      const t = clock.getElapsedTime();
      starRef.current.rotation.y = t * 0.5;
      starRef.current.position.y = 6.5 + Math.sin(t * 2) * 0.2;
    }
  });

  return (
    <group ref={groupRef}>
      {/* 1. Leaves */}
      <TreeSystem 
        count={CONFIG.counts.leaves}
        geometry={leafGeo}
        material={leafMat}
        mode={mode}
        getTreePos={() => getConePoint(12, 4)}
        getColor={() => Math.random() > 0.5 ? CONFIG.colors.warmRose : CONFIG.colors.softCherry}
      />

      {/* 2. Gems */}
      <TreeSystem 
        count={CONFIG.counts.gems}
        geometry={gemGeo}
        material={gemMat}
        mode={mode}
        getTreePos={() => getConePoint(12, 4.2)}
        getColor={() => Math.random() > 0.3 ? CONFIG.colors.champagne : CONFIG.colors.warmRose}
      />

      {/* 3. Ribbons */}
      <TreeSystem 
        count={CONFIG.counts.ribbons}
        geometry={ribbonGeo}
        material={ribbonMat}
        mode={mode}
        getTreePos={(i) => getSpiralPoint(i / CONFIG.counts.ribbons, 13, 5.5, 3.5)}
        getColor={() => CONFIG.colors.champagne}
        lookAtCamera
      />

      {/* 4. Top Star */}
      <mesh ref={starRef} geometry={starGeo} material={starMat} position={[0, 6.5, 0]} />

      {/* 5. Sparkles */}
      <CustomSparkles count={500} size={4.0} color={CONFIG.colors.champagne} speed={2.0} area="ribbon" />
      <CustomSparkles count={500} size={6.0} color={CONFIG.colors.softCherry} speed={1.5} area="tree" />
      <group position={[0, 6.5, 0]}>
        <CustomSparkles count={80} size={5.0} color={CONFIG.colors.warmYellow} speed={3.0} area="star" />
      </group>
    </group>
  );
};