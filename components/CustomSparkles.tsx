import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getConePoint, getSpherePoint } from '../utils';

interface CustomSparklesProps {
  count: number;
  size: number;
  color: THREE.Color;
  speed: number;
  area: 'tree' | 'star' | 'ribbon';
}

const SparkleMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color() },
    uBaseSize: { value: 10.0 },
    uPixelRatio: { value: 1.0 }
  },
  vertexShader: `
    uniform float uTime;
    uniform float uBaseSize;
    uniform float uPixelRatio;
    
    attribute float size;
    attribute float speed;
    attribute float phase;
    
    varying float vAlpha;
    
    void main() {
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mvPosition;
      
      float blink = 0.5 + 0.5 * sin(uTime * speed + phase);
      vAlpha = blink;
      
      gl_PointSize = uBaseSize * size * uPixelRatio * (10.0 / -mvPosition.z);
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    varying float vAlpha;
    
    void main() {
      vec2 cxy = 2.0 * gl_PointCoord - 1.0;
      float r = dot(cxy, cxy);
      if (r > 1.0) discard;
      gl_FragColor = vec4(uColor, vAlpha);
    }
  `
};

export const CustomSparkles: React.FC<CustomSparklesProps> = ({ count, size, color, speed, area }) => {
  const meshRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const { positions, sizes, speeds, phases } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      let pos: THREE.Vector3;
      if (area === 'tree') {
        pos = getConePoint(12, 4.5);
      } else if (area === 'star') {
        pos = new THREE.Vector3(0, 6.5, 0).add(getSpherePoint(1.5));
      } else {
        // Ribbon / Ambient area
        pos = new THREE.Vector3(
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 12,
          (Math.random() - 0.5) * 10
        );
      }

      positions[i * 3] = pos.x;
      positions[i * 3 + 1] = pos.y;
      positions[i * 3 + 2] = pos.z;

      sizes[i] = Math.random();
      speeds[i] = speed * (0.5 + Math.random());
      phases[i] = Math.random() * Math.PI * 2;
    }

    return { positions, sizes, speeds, phases };
  }, [count, speed, area]);

  useFrame(({ clock, viewport }) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = clock.getElapsedTime();
      // Adjust size slightly based on viewport to look good on mobile
      materialRef.current.uniforms.uBaseSize.value = size * (viewport.width < 10 ? 1.5 : 1);
      materialRef.current.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
    }
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={count}
          array={sizes}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-speed"
          count={count}
          array={speeds}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-phase"
          count={count}
          array={phases}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        attach="material"
        args={[SparkleMaterial]}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms-uColor-value={color}
      />
    </points>
  );
};