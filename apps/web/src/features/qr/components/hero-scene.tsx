"use client";

import Box from "@mui/material/Box";
import { ContactShadows, Float, PerspectiveCamera } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import { Suspense, useMemo, useRef } from "react";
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

const matrixSize = 29;
const dummy = new THREE.Object3D();
const pointerVector = new THREE.Vector2();

const backdropVertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 transformed = position;
    transformed.z += sin((uv.x + uv.y) * 8.0) * 0.04;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
  }
`;

const backdropFragmentShader = `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec3 uBlue;
  uniform vec3 uIvory;
  varying vec2 vUv;

  float softCircle(vec2 point, vec2 center, float radius) {
    return smoothstep(radius, radius - 0.42, distance(point, center));
  }

  void main() {
    vec2 uv = vUv;
    vec2 drift = vec2(sin(uTime * 0.17), cos(uTime * 0.14)) * 0.045;
    vec2 pointer = uPointer * 0.08;
    float blueBloom = softCircle(uv, vec2(0.72, 0.34) + drift + pointer, 0.58);
    float pearlBloom = softCircle(uv, vec2(0.48, 0.76) - drift * 0.6, 0.66);
    float scan = sin((uv.x + uv.y + uTime * 0.04) * 52.0) * 0.018;
    vec3 base = mix(uIvory, uBlue, blueBloom * 0.42);
    base = mix(base, vec3(1.0), pearlBloom * 0.28);
    base += scan;
    gl_FragColor = vec4(base, 0.78);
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
      0.045,
    );
  });

  return (
    <mesh position={[1.2, 0.1, -3.9]} scale={[13.6, 8.4, 1]}>
      <planeGeometry args={[1, 1, 48, 48]} />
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

  useFrame(({ clock }) => {
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.x * 0.34, 0.045);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, pointer.y * 0.2, 0.045);
    camera.position.z = THREE.MathUtils.lerp(
      camera.position.z,
      7.2 + Math.sin(clock.elapsedTime * 0.46) * 0.1,
      0.035,
    );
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
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -0.24 + pointer.y * 0.12,
        0.055,
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        0.42 + pointer.x * 0.22,
        0.055,
      );
      groupRef.current.position.y = Math.sin(time * 0.7) * 0.08;
    }

    if (!meshRef.current) {
      return;
    }

    cells.forEach((cell, index) => {
      const centeredX = cell.x - matrixSize / 2 + 0.5;
      const centeredY = matrixSize / 2 - cell.y - 0.5;
      const wave = Math.sin(time * 1.4 + cell.delay * 4.8 + centeredX * 0.1) * 0.12;
      const target = cell.active ? 1 : 0.035;
      const morph = THREE.MathUtils.smoothstep(
        Math.sin(time * 0.7 + cell.delay * Math.PI * 2) * 0.5 + 0.5,
        0.16,
        1,
      );
      const scale = 0.145 * (cell.active ? 0.72 + morph * 0.28 : target);

      dummy.position.set(centeredX * 0.18, centeredY * 0.18, cell.active ? wave : -0.18);
      dummy.scale.set(scale, scale, cell.active ? 0.085 + Math.abs(wave) * 0.18 : 0.01);
      dummy.rotation.z = cell.active ? wave * 0.24 : 0;
      dummy.updateMatrix();
      meshRef.current?.setMatrixAt(index, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <Float speed={1.25} rotationIntensity={0.28} floatIntensity={0.55}>
      <group ref={groupRef} position={[0, 0.05, 0]}>
        <instancedMesh ref={meshRef} args={[undefined, undefined, cells.length]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color={materialColor}
            metalness={0.48}
            roughness={0.22}
            emissive={design.useMulticolor ? design.gradientFrom : "#000000"}
            emissiveIntensity={design.useMulticolor ? 0.18 : 0}
          />
        </instancedMesh>
        <mesh position={[0, 0, -0.12]}>
          <boxGeometry args={[5.85, 5.85, 0.06]} />
          <meshPhysicalMaterial
            color={design.transparentBackground ? "#f8f9fb" : design.backgroundColor}
            roughness={0.18}
            metalness={0.04}
            transmission={0.18}
            clearcoat={0.42}
            clearcoatRoughness={0.2}
            transparent
            opacity={0.72}
          />
        </mesh>
      </group>
    </Float>
  );
}

function FloatingParticles() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const particles = useMemo(
    () =>
      Array.from({ length: 70 }, (_, index) => ({
        x: Math.sin(index * 19.17) * 5.8,
        y: Math.cos(index * 12.11) * 3.4,
        z: -2.4 - (index % 9) * 0.26,
        scale: 0.025 + (index % 5) * 0.011,
        speed: 0.28 + (index % 7) * 0.035,
      })),
    [],
  );

  useFrame(({ clock, pointer }) => {
    const time = clock.elapsedTime;

    if (!meshRef.current) {
      return;
    }

    particles.forEach((particle, index) => {
      dummy.position.set(
        particle.x + pointer.x * 0.22 + Math.sin(time * particle.speed + index) * 0.14,
        particle.y + pointer.y * 0.18 + Math.cos(time * particle.speed + index) * 0.12,
        particle.z,
      );
      dummy.scale.setScalar(particle.scale);
      dummy.rotation.z = time * particle.speed + index;
      dummy.updateMatrix();
      meshRef.current?.setMatrixAt(index, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, particles.length]}>
      <boxGeometry args={[1, 1, 0.2]} />
      <meshBasicMaterial color="#2d6dff" transparent opacity={0.34} />
    </instancedMesh>
  );
}

function SceneLights() {
  return (
    <>
      <ambientLight intensity={1.6} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} color="#ffffff" />
      <pointLight position={[-3.5, 2.5, 3]} intensity={4.5} color="#83a8ff" />
      <pointLight position={[3.4, -1.6, 2.2]} intensity={2.2} color="#ffffff" />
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
          "radial-gradient(circle at 58% 24%, rgba(45,109,255,0.24), transparent 24rem), radial-gradient(circle at 70% 70%, rgba(255,255,255,0.72), transparent 30rem)",
      }}
    >
      <Canvas
        dpr={[1, 1.75]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        camera={{ position: [0, 0, 7.2], fov: 42 }}
      >
        <PerspectiveCamera makeDefault position={[0, 0, 7.2]} fov={42} />
        <CameraRig />
        <SceneLights />
        <Suspense fallback={null}>
          <ShaderBackdrop />
          <FloatingParticles />
          <QrSculpture />
          <ContactShadows
            position={[0, -3.08, 0]}
            opacity={0.22}
            width={7}
            height={7}
            blur={2.8}
            far={6}
          />
        </Suspense>
      </Canvas>
    </Box>
  );
}
