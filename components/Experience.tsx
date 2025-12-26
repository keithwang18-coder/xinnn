import React, { useRef, useContext } from 'react';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { useFrame } from '@react-three/fiber';
import { MagicTree } from './MagicTree';
import { CONFIG } from '../constants';
import { GestureContext } from '../context/GestureContext';
import * as THREE from 'three';

interface ExperienceProps {
  mode: 'TREE' | 'EXPLODE';
}

export const Experience: React.FC<ExperienceProps> = ({ mode }) => {
  const { isGestureMode, gesture, handPosition } = useContext(GestureContext);
  const groupRef = useRef<THREE.Group>(null);
  const prevHandX = useRef(0.5);

  useFrame((state, delta) => {
    // Handle Rotation
    if (groupRef.current) {
      if (isGestureMode && gesture === 'OPEN') {
        // High sensitivity rotation based on hand X movement
        const deltaX = handPosition.x - prevHandX.current;
        // Apply rotation (sensitivity multiplier 10)
        groupRef.current.rotation.y += deltaX * 10;
        
        // Damping/Smoothing for the reference value
        prevHandX.current = THREE.MathUtils.lerp(prevHandX.current, handPosition.x, 0.1);
      } else {
        // Auto rotate if not controlling
        groupRef.current.rotation.y += delta * 0.1;
        // Sync ref to current position to avoid jump when starting gesture
        if (isGestureMode) prevHandX.current = handPosition.x;
      }
    }
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 2, 28]} fov={50} />
      <OrbitControls 
        enablePan={false}
        minDistance={10}
        maxDistance={50}
        enableDamping
        dampingFactor={0.05}
        rotateSpeed={0.5}
        enabled={!isGestureMode}
      />

      {/* Lighting */}
      <ambientLight intensity={1.5} color="#331015" />
      
      <spotLight 
        color="#F06292" 
        intensity={30} 
        position={[10, 10, -10]} 
        angle={0.5} 
        penumbra={1} 
      />
      
      <spotLight 
        color="#FFDAB9" 
        intensity={22} 
        position={[-10, 8, -10]} 
        angle={0.6} 
        penumbra={1} 
      />
      
      <pointLight 
        color="#FFF5E1" 
        intensity={12} 
        distance={20} 
        position={[0, -5, 5]} 
      />

      {/* Fog for depth */}
      <fog attach="fog" args={[CONFIG.colors.bg, 0.02]} />

      {/* Content */}
      <group ref={groupRef}>
        <MagicTree mode={mode} />
      </group>

      {/* Effects */}
      <EffectComposer enableNormalPass={false}>
        <Bloom 
          luminanceThreshold={0.6} 
          mipmapBlur 
          intensity={1.3} 
          radius={0.6} 
        />
      </EffectComposer>
    </>
  );
};