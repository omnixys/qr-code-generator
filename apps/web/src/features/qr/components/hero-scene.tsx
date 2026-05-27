"use client";

import Box from "@mui/material/Box";
import { ContactShadows, Float, PerspectiveCamera } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import { Suspense, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { buildQrPayload } from "../qr-data";
import { useQrStudioStore } from "../store";
import { FallbackQrArt } from "./fallback-qr-art";

interface Cell {
  x: number;
  y: number;
  active: boolean;
  delay: number;
}

interface Particle {
  x: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
  vx: number;
  vy: number;
  vz: number;
}

const matrixSize = 29;
const dummy = new THREE.Object3D();
const pointerVector = new THREE.Vector2();
const velocityVector = new THREE.Vector3();

const backdropVertexShader = `
  varying vec2 vUv;
  varying vec3 vPos;

  void main() {
    vUv = uv;
    vPos = position;
    vec3 transformed = position;
    // More aggressive wave
    transformed.z += sin((uv.x + uv.y) * 12.0 + sin(uv.x * 8.0)) * 0.12;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
  }
`;

const backdropFragmentShader = `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec3 uBlue;
  uniform vec3 uIvory;
  varying vec2 vUv;
  varying vec3 vPos;

  float softCircle(vec2 point, vec2 center, float radius) {
    float dist = distance(point, center);
    return smoothstep(radius + 0.2, radius - 0.6, dist);
  }

  float volumetricGlow(vec2 uv, vec2 center, float radius) {
    float dist = distance(uv, center);
    return exp(-dist * dist / (radius * radius)) * 0.8;
  }

  void main() {
    vec2 uv = vUv;
    
    // More dramatic drift
    vec2 drift = vec2(sin(uTime * 0.14) * 1.2, cos(uTime * 0.11) * 1.4) * 0.08;
    vec2 pointer = uPointer * 0.18;
    
    // Volumetric glow centers
    float blueGlow = volumetricGlow(uv, vec2(0.72, 0.34) + drift + pointer, 0.72);
    float pearlGlow = volumetricGlow(uv, vec2(0.28, 0.58) - drift * 0.8, 0.82);
    float purpleGlow = volumetricGlow(uv, vec2(0.54, 0.74) + drift * 0.6, 0.68);
    
    // Soft circles for more definition
    float blueBloom = softCircle(uv, vec2(0.72, 0.34) + drift + pointer, 0.58);
    float pearlBloom = softCircle(uv, vec2(0.28, 0.58) - drift * 0.8, 0.66);
    
    // Atmospheric scan lines
    float scan = sin((uv.x + uv.y + uTime * 0.08) * 64.0) * 0.024;
    
    // Base composition with volumetric blending
    vec3 base = mix(uIvory, uBlue, (blueBloom * 0.5 + blueGlow * 0.4) * 0.6);
    base = mix(base, vec3(1.0), (pearlBloom * 0.3 + pearlGlow * 0.3) * 0.5);
    base = mix(base, vec3(0.65, 0.72, 1.0), purpleGlow * 0.28);
    
    // Add scan and cinematic contrast
    base += scan * 0.8;
    base += blueGlow * vec3(0.4, 0.5, 1.0) * 0.3;
    base += pearlGlow * vec3(0.2, 0.2, 0.2) * 0.2;
    
    // Opacity and final output
    float finalAlpha = 0.82 + (blueGlow + pearlGlow + purpleGlow) * 0.12;
    gl_FragColor = vec4(base, finalAlpha);
  }
`;

const hashString = (value: string) => {
  let hash = 2166136261;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
};

const isFinder = (x: number, y: number) => {
  const zones = [
    { x: 0, y: 0 },
    { x: matrixSize - 7, y: 0 },
    { x: 0, y: matrixSize - 7 },
  ];

  return zones.some((zone) => {
    const localX = x - zone.x;
    const localY = y - zone.y;
    const inside = localX >= 0 && localX < 7 && localY >= 0 && localY < 7;

    if (!inside) {
      return false;
    }

    return (
      localX === 0 ||
      localX === 6 ||
      localY === 0 ||
      localY === 6 ||
      (localX >= 2 && localX <= 4 && localY >= 2 && localY <= 4)
    );
  });
};

const createMatrix = (payload: string) => {
  const seed = hashString(payload);

  return Array.from({ length: matrixSize * matrixSize }, (_, index): Cell => {
    const x = index % matrixSize;
    const y = Math.floor(index / matrixSize);
    const finder = isFinder(x, y);
    const hash = Math.imul(seed + x * 374_761_393 + y * 668_265_263, 2_246_822_519);

    return {
      x,
      y,
      active: finder || (hash >>> 29) % 5 < 2,
      delay: ((x * 13 + y * 7) % 19) / 19,
    };
  });
};

function ShaderBackdrop() {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uBlue: { value: new THREE.Color("#8fb0ff") },
      uIvory: { value: new THREE.Color("#f7f8fb") },
    }),
    [],
  );

  useFrame(({ clock, pointer }) => {
    uniforms.uTime.value = clock.elapsedTime;
    uniforms.uPointer.value.lerp(
      pointerVector.set(pointer.x, pointer.y),
      0.062,
    );
  });

  return (
    <mesh position={[1.4, 0.18, -4.2]} scale={[15.8, 9.2, 1]}>
      <planeGeometry args={[1, 1, 64, 64]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={backdropVertexShader}
        fragmentShader={backdropFragmentShader}
      />
    </mesh>
  );
}

function CameraRig() {
  const { camera, pointer } = useThree();
  const targetX = useRef(0);
  const targetY = useRef(0);
  const targetZ = useRef(0);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;

    // Target position with inertia and dampening
    targetX.current = THREE.MathUtils.lerp(targetX.current, pointer.x * 0.62, 0.032);
    targetY.current = THREE.MathUtils.lerp(targetY.current, pointer.y * 0.38, 0.032);
    
    // Cinematic floating camera with drift
    const drift = Math.sin(time * 0.28) * 0.14;
    const sway = Math.cos(time * 0.18) * 0.08;
    
    camera.position.x = THREE.MathUtils.lerp(
      camera.position.x,
      targetX.current + drift,
      0.04
    );
    camera.position.y = THREE.MathUtils.lerp(
      camera.position.y,
      targetY.current + sway,
      0.04
    );
    
    // Z movement with floating effect
    targetZ.current = 8.2 + Math.sin(time * 0.38) * 0.24 + pointer.y * 0.18;
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ.current, 0.038);
    
    camera.lookAt(0, 0, 0);
  });

  return null;
}

function QrSculpture() {
  const formValues = useQrStudioStore((state) => state.formValues);
  const design = useQrStudioStore((state) => state.design);
  const payload = useMemo(() => buildQrPayload(formValues), [formValues]);
  const cells = useMemo(() => createMatrix(payload), [payload]);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const materialColor = design.useGradient ? design.gradientTo : design.foregroundColor;

  useFrame(({ clock, pointer }) => {
    const time = clock.elapsedTime;

    if (groupRef.current) {
      // Aggressive rotation with pointer influence
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -0.18 + pointer.y * 0.32,
        0.065,
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        0.52 + pointer.x * 0.48,
        0.065,
      );
      
      // Complex floating motion
      const floatX = Math.sin(time * 0.52) * 0.18;
      const floatY = Math.sin(time * 0.38 + 1.2) * 0.22;
      groupRef.current.position.x = floatX;
      groupRef.current.position.y = floatY;
      groupRef.current.position.z = Math.sin(time * 0.28) * 0.12;
    }

    if (!meshRef.current) {
      return;
    }

    cells.forEach((cell, index) => {
      const centeredX = cell.x - matrixSize / 2 + 0.5;
      const centeredY = matrixSize / 2 - cell.y - 0.5;
      
      // More aggressive wave with pointer influence
      const waveInfluence = Math.sin(
        time * 1.8 + 
        cell.delay * 6.2 + 
        centeredX * 0.14 + 
        pointer.x * 0.22 +
        pointer.y * 0.18
      ) * 0.22;
      
      const target = cell.active ? 1 : 0.025;
      
      // Dynamic morphing
      const morph = THREE.MathUtils.smoothstep(
        Math.sin(time * 0.92 + cell.delay * Math.PI * 2 + pointer.x * 0.28) * 0.5 + 0.5,
        0.12,
        0.88,
      );
      
      // Scale with active cell enhanced effect
      const scale = 0.165 * (cell.active ? 0.78 + morph * 0.42 : target);

      // Position with expanded spacing
      dummy.position.set(
        centeredX * 0.22,
        centeredY * 0.22,
        cell.active ? waveInfluence : -0.24
      );
      
      // Scale with Z depth enhancement
      dummy.scale.set(
        scale,
        scale,
        cell.active ? 0.12 + Math.abs(waveInfluence) * 0.28 : 0.008
      );
      
      // Rotation with wave effect
      dummy.rotation.z = cell.active ? waveInfluence * 0.42 : 0;
      dummy.rotation.x = cell.active ? Math.sin(time * 0.8 + cell.delay * 4) * 0.12 : 0;
      
      dummy.updateMatrix();
      meshRef.current?.setMatrixAt(index, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <Float speed={1.8} rotationIntensity={0.48} floatIntensity={0.82}>
      <group ref={groupRef} position={[0, 0.08, 0]} scale={1.24}>
        <instancedMesh ref={meshRef} args={[undefined, undefined, cells.length]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color={materialColor}
            metalness={0.58}
            roughness={0.18}
            emissive={design.useMulticolor ? design.gradientFrom : "#000000"}
            emissiveIntensity={design.useMulticolor ? 0.32 : 0.08}
          />
        </instancedMesh>
        <mesh position={[0, 0, -0.18]}>
          <boxGeometry args={[6.24, 6.24, 0.08]} />
          <meshPhysicalMaterial
            color={design.transparentBackground ? "#f8f9fb" : design.backgroundColor}
            roughness={0.12}
            metalness={0.08}
            transmission={0.24}
            clearcoat={0.58}
            clearcoatRoughness={0.16}
            transparent
            opacity={0.78}
          />
        </mesh>
      </group>
    </Float>
  );
}

function FloatingParticles() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const particleDataRef = useRef<Particle[]>([]);
  
  // Initialize with expanded particle count
  if (particleDataRef.current.length === 0) {
    particleDataRef.current = Array.from({ length: 220 }, (_, index) => ({
      x: (Math.sin(index * 19.17) * 8.4) + (Math.random() - 0.5) * 2,
      y: (Math.cos(index * 12.11) * 5.8) + (Math.random() - 0.5) * 2,
      z: -3.2 - (index % 12) * 0.38,
      scale: 0.028 + (index % 8) * 0.016,
      speed: 0.32 + (index % 9) * 0.048,
      vx: (Math.random() - 0.5) * 0.04,
      vy: (Math.random() - 0.5) * 0.04,
      vz: (Math.random() - 0.5) * 0.02,
    }));
  }

  const particles = particleDataRef.current;

  useFrame(({ clock, pointer }) => {
    const time = clock.elapsedTime;

    if (!meshRef.current) {
      return;
    }

    particles.forEach((particle, index) => {
      // Pointer distance for repulsion/attraction
      const pointerDist = Math.sqrt(
        Math.pow(pointer.x - particle.x / 10, 2) +
        Math.pow(pointer.y - particle.y / 10, 2)
      );

      // Particle physics - repulsion from pointer
      if (pointerDist < 2) {
        const force = (1 - pointerDist / 2) * 0.08;
        const angle = Math.atan2(
          particle.y / 10 - pointer.y,
          particle.x / 10 - pointer.x
        );
        particle.vx += Math.cos(angle) * force;
        particle.vy += Math.sin(angle) * force;
      }

      // Natural floating drift
      particle.vx += (Math.sin(time * particle.speed + index) - 0.5) * 0.008;
      particle.vy += (Math.cos(time * particle.speed * 0.8 + index) - 0.5) * 0.008;
      particle.vz += (Math.sin(time * particle.speed * 0.6 + index * 2) - 0.5) * 0.006;

      // Damping
      particle.vx *= 0.96;
      particle.vy *= 0.96;
      particle.vz *= 0.96;

      // Update position
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.z += particle.vz;

      // Bounds wrapping
      if (particle.x > 8.8) particle.x = -8.8;
      if (particle.x < -8.8) particle.x = 8.8;
      if (particle.y > 6.2) particle.y = -6.2;
      if (particle.y < -6.2) particle.y = 6.2;
      if (particle.z > 1) particle.z = -4;
      if (particle.z < -5) particle.z = 0;

      // Cinematic movement with oscillation
      const oscX = Math.sin(time * particle.speed * 0.4 + index * 0.3) * 0.18;
      const oscY = Math.cos(time * particle.speed * 0.3 + index * 0.5) * 0.14;
      const oscZ = Math.sin(time * particle.speed * 0.5 + index * 0.7) * 0.08;

      dummy.position.set(
        particle.x + pointer.x * 0.28 + oscX,
        particle.y + pointer.y * 0.22 + oscY,
        particle.z + oscZ,
      );

      // Scale variation with time
      const scaleVariation = 0.8 + Math.sin(time * particle.speed * 2 + index) * 0.2;
      dummy.scale.setScalar(particle.scale * scaleVariation);

      // Rotation based on velocity
      dummy.rotation.z = Math.atan2(particle.vy, particle.vx) + time * particle.speed;
      dummy.rotation.x = time * particle.speed * 0.6 + index;
      dummy.rotation.y = time * particle.speed * 0.8 + index * 0.5;

      dummy.updateMatrix();
      meshRef.current?.setMatrixAt(index, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, particles.length]}>
      <boxGeometry args={[1, 1, 0.28]} />
      <meshBasicMaterial 
        color="#2d6dff" 
        transparent 
        opacity={0.42}
      />
    </instancedMesh>
  );
}

function SceneLights() {
  const lightRef1 = useRef<THREE.PointLight>(null);
  const lightRef2 = useRef<THREE.PointLight>(null);

  useFrame(({ pointer }) => {
    // Dynamic light movement with pointer
    if (lightRef1.current) {
      lightRef1.current.position.x = -4.2 + pointer.x * 2;
      lightRef1.current.position.y = 3.8 + pointer.y * 1.5;
    }
    if (lightRef2.current) {
      lightRef2.current.position.x = 4.2 - pointer.x * 2;
      lightRef2.current.position.y = -2.2 - pointer.y * 1.5;
    }
  });

  return (
    <>
      <ambientLight intensity={1.8} />
      <directionalLight position={[5, 7, 6]} intensity={2.8} color="#ffffff" />
      <pointLight
        ref={lightRef1}
        position={[-4.2, 3.8, 4]}
        intensity={6.2}
        color="#83a8ff"
        distance={20}
        decay={2}
      />
      <pointLight
        ref={lightRef2}
        position={[4.2, -2.2, 3.5]}
        intensity={4.8}
        color="#a08eff"
        distance={18}
        decay={2}
      />
      <pointLight
        position={[0, -2, 0]}
        intensity={2.4}
        color="#2d6dff"
        distance={16}
        decay={2}
      />
    </>
  );
}

export function HeroScene() {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return (
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          display: "grid",
          placeItems: "center",
          opacity: 0.72,
        }}
      >
        <FallbackQrArt />
      </Box>
    );
  }

  return (
    <Box
      aria-hidden="true"
      sx={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        background:
          "radial-gradient(circle at 62% 28%, rgba(45,109,255,0.32), transparent 28rem), radial-gradient(circle at 72% 68%, rgba(255,255,255,0.64), transparent 32rem), radial-gradient(circle at 28% 62%, rgba(160,136,255,0.24), transparent 26rem)",
      }}
    >
      <Canvas
        dpr={[1, 1.8]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        camera={{ position: [0, 0, 8.2], fov: 42 }}
      >
        <PerspectiveCamera makeDefault position={[0, 0, 8.2]} fov={42} />
        <CameraRig />
        <SceneLights />
        <Suspense fallback={null}>
          <ShaderBackdrop />
          <FloatingParticles />
          <QrSculpture />
          <ContactShadows
            position={[0, -3.8, 0]}
            opacity={0.32}
            width={9}
            height={9}
            blur={3.2}
            far={8}
          />
        </Suspense>
      </Canvas>
    </Box>
  );
}
