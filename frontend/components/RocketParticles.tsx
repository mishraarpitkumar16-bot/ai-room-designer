'use client';

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const ParticleRocket = () => {
  const points = useRef<THREE.Points>(null);
  
  const particleCount = 15000;
  
  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const cols = new Float32Array(particleCount * 3);
    
    const cyan = new THREE.Color('#00f5ff');
    const gold = new THREE.Color('#f59e0b');
    
    for (let i = 0; i < particleCount; i++) {
      let x, y, z;
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      
      const section = Math.random();
      
      if (section < 0.7) {
        // Body (Dense Cylinder)
        const radius = 0.6 + Math.random() * 0.2;
        const height = (Math.random() - 0.5) * 5;
        x = radius * Math.cos(theta);
        y = height;
        z = radius * Math.sin(theta);
        
        cyan.toArray(cols, i * 3);
      } else if (section < 0.9) {
        // Nose/Core (Glowing Cone)
        const height = Math.random() * 3 + 2.5;
        const radius = (1 - (height - 2.5) / 3) * 0.8;
        x = radius * Math.cos(theta);
        y = height;
        z = radius * Math.sin(theta);
        
        gold.toArray(cols, i * 3);
      } else {
        // Exhaust/Fins
        const height = -2.5 - Math.random() * 2;
        const radius = 0.4 + Math.random() * 2.0;
        x = radius * Math.cos(theta * 2); // Make it a bit more "finned"
        y = height;
        z = radius * Math.sin(theta * 2);
        
        gold.toArray(cols, i * 3);
      }
      
      // Add subtle noise
      x += (Math.random() - 0.5) * 0.1;
      z += (Math.random() - 0.5) * 0.1;
      
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
    }
    
    return [pos, cols];
  }, []);

  useFrame((state: any) => {
    if (points.current) {
      points.current.rotation.y += 0.002;
      points.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      points.current.position.y = Math.sin(state.clock.elapsedTime) * 0.2;
    }
  });

  return (
    // @ts-ignore
    <points ref={points}>
      {/* @ts-ignore */}
      <bufferGeometry>
        {/* @ts-ignore */}
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
        {/* @ts-ignore */}
        <bufferAttribute
          attach="attributes-color"
          count={particleCount}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      {/* @ts-ignore */}
      <pointsMaterial
        size={0.015}
        vertexColors
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        sizeAttenuation={true}
      />
    </points>
  );
};

const StarField = () => {
  const points = useRef<THREE.Points>(null);
  const count = 5000;
  
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 50;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 50;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 50;
    }
    return pos;
  }, []);

  useFrame(() => {
    if (points.current) {
      points.current.rotation.y += 0.0005;
    }
  });

  return (
    // @ts-ignore
    <points ref={points}>
      {/* @ts-ignore */}
      <bufferGeometry>
        {/* @ts-ignore */}
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      {/* @ts-ignore */}
      <pointsMaterial size={0.02} color="#ffffff" transparent opacity={0.3} />
    </points>
  );
}

export default function RocketParticles() {
  return (
    <div className="fixed inset-0 z-[-5] pointer-events-none">
      <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
        <color attach="background" args={['#020617']} />
        <ambientLight intensity={0.5} />
        <StarField />
        <ParticleRocket />
      </Canvas>
    </div>
  );
}
