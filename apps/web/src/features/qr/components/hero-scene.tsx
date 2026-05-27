"use client";

import Box from "@mui/material/Box";
import { ContactShadows, Float, PerformanceMonitor, PerspectiveCamera } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, DepthOfField, EffectComposer, Vignette } from "@react-three/postprocessing";
import { useReducedMotion } from "framer-motion";
import { BlendFunction, KernelSize } from "postprocessing";
import { Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { CINEMATIC_BURST_EVENT, type CinematicBurstDetail } from "../cinematic-events";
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
  baseX: number;
  baseY: number;
  baseZ: number;
  scale: number;
  speed: number;
  phase: number;
  depth: number;
  vx: number;
  vy: number;
  vz: number;
  color: THREE.Color;
}

interface Trail {
  x: number;
  y: number;
  z: number;
  length: number;
  width: number;
  speed: number;
  phase: number;
  angle: number;
}

interface Fragment {
  x: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
  phase: number;
  edge: number;
  rotation: THREE.Euler;
}

interface BurstParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scale: number;
  spin: number;
  color: THREE.Color;
}

interface LiquidRipple {
  x: number;
  y: number;
  age: number;
  life: number;
  strength: number;
  radiusSpeed: number;
}

interface LiquidRippleFieldState {
  ripples: LiquidRipple[];
  pointer: THREE.Vector2;
  velocity: THREE.Vector2;
  intensity: number;
  lastSpawn: number;
}

type QualityTier = "high" | "balanced" | "mobile";

interface QualitySettings {
  tier: QualityTier;
  dpr: [number, number];
  particleCount: number;
  trailCount: number;
  fragmentCount: number;
  tunnelRings: number;
  tunnelDensity: number;
  burstCount: number;
  beamCount: number;
  bloomIntensity: number;
  fogDensity: number;
  shadows: boolean;
  depthOfField: boolean;
}

const QUALITY: Record<QualityTier, QualitySettings> = {
  high: {
    tier: "high",
    dpr: [1, 2],
    particleCount: 360,
    trailCount: 48,
    fragmentCount: 34,
    tunnelRings: 13,
    tunnelDensity: 1,
    burstCount: 96,
    beamCount: 7,
    bloomIntensity: 0.72,
    fogDensity: 0.058,
    shadows: true,
    depthOfField: true,
  },
  balanced: {
    tier: "balanced",
    dpr: [1, 1.55],
    particleCount: 220,
    trailCount: 32,
    fragmentCount: 24,
    tunnelRings: 9,
    tunnelDensity: 2,
    burstCount: 72,
    beamCount: 5,
    bloomIntensity: 0.58,
    fogDensity: 0.048,
    shadows: true,
    depthOfField: true,
  },
  mobile: {
    tier: "mobile",
    dpr: [1, 1.2],
    particleCount: 108,
    trailCount: 16,
    fragmentCount: 12,
    tunnelRings: 5,
    tunnelDensity: 3,
    burstCount: 44,
    beamCount: 3,
    bloomIntensity: 0.42,
    fogDensity: 0.034,
    shadows: false,
    depthOfField: false,
  },
};

const matrixSize = 29;
const MAX_LIQUID_RIPPLES = 8;
const LIQUID_RIPPLE_LIMIT = 12;
const LIQUID_RIPPLE_LIFE = 2.8;
const getSceneFocusX = (quality: QualitySettings) => (quality.tier === "mobile" ? 1.22 : 2.28);
const dummy = new THREE.Object3D();
const pointerVector = new THREE.Vector2();
const tempColor = new THREE.Color();
const burstPalette = ["#f8fbff", "#aecaeb", "#7ee7ff", "#a690ff", "#f8dca8"].map(
  (color) => new THREE.Color(color),
);
const getBurstColor = (index: number) =>
  burstPalette[index % burstPalette.length] ?? tempColor.set("#f8fbff");

type LiquidRippleUniforms = {
  uRipples: { value: THREE.Vector4[] };
  uRippleCount: { value: number };
  uRippleIntensity: { value: number };
};

const createLiquidRippleField = (): LiquidRippleFieldState => ({
  ripples: [],
  pointer: new THREE.Vector2(0, 0),
  velocity: new THREE.Vector2(0, 0),
  intensity: 0,
  lastSpawn: 0,
});

const createLiquidRippleUniforms = (): LiquidRippleUniforms => ({
  uRipples: {
    value: Array.from({ length: MAX_LIQUID_RIPPLES }, () => new THREE.Vector4(0, 0, 99, 0)),
  },
  uRippleCount: { value: 0 },
  uRippleIntensity: { value: 0 },
});

const setLiquidRippleUniforms = (
  uniforms: LiquidRippleUniforms,
  liquidField: MutableRefObject<LiquidRippleFieldState>,
  strengthMultiplier = 1,
) => {
  const { ripples, intensity } = liquidField.current;
  const count = Math.min(ripples.length, MAX_LIQUID_RIPPLES);

  uniforms.uRippleCount.value = count;
  uniforms.uRippleIntensity.value = intensity * strengthMultiplier;

  for (let index = 0; index < MAX_LIQUID_RIPPLES; index += 1) {
    const ripple = ripples[index];
    const target = uniforms.uRipples.value[index];

    if (!target) {
      continue;
    }

    if (!ripple) {
      target.set(0, 0, 99, 0);
      continue;
    }

    target.set(ripple.x, ripple.y, ripple.age, ripple.strength * strengthMultiplier);
  }
};

const pushLiquidRipple = (
  liquidField: MutableRefObject<LiquidRippleFieldState>,
  x: number,
  y: number,
  strength: number,
  quality: QualitySettings,
) => {
  liquidField.current.ripples.unshift({
    x,
    y,
    age: 0,
    life: LIQUID_RIPPLE_LIFE,
    strength: THREE.MathUtils.clamp(strength, 0.12, quality.tier === "mobile" ? 0.72 : 1.05),
    radiusSpeed: quality.tier === "mobile" ? 0.24 : 0.3,
  });

  if (liquidField.current.ripples.length > LIQUID_RIPPLE_LIMIT) {
    liquidField.current.ripples.length = LIQUID_RIPPLE_LIMIT;
  }
};

const sampleLiquidRippleHeight = (
  x: number,
  y: number,
  liquidField: MutableRefObject<LiquidRippleFieldState>,
  strengthMultiplier = 1,
) => {
  let height = 0;

  for (const ripple of liquidField.current.ripples) {
    const progress = THREE.MathUtils.clamp(ripple.age / ripple.life, 0, 1);

    if (progress >= 1) {
      continue;
    }

    const dx = x - ripple.x;
    const dy = y - ripple.y;
    const distance = Math.hypot(dx, dy);
    const radius = ripple.age * ripple.radiusSpeed;
    const envelope = Math.exp(-((distance - radius) * (distance - radius)) * 18) * (1 - progress);
    const wave = Math.sin((distance - radius) * 18) * envelope * ripple.strength;

    height += wave;
  }

  return height * strengthMultiplier;
};

const backdropVertexShader = `
  #define MAX_LIQUID_RIPPLES 8

  uniform vec4 uRipples[MAX_LIQUID_RIPPLES];
  uniform int uRippleCount;
  uniform float uRippleIntensity;
  varying vec2 vUv;
  varying vec3 vPos;

  float liquidHeight(vec2 uv) {
    float height = 0.0;

    for (int i = 0; i < MAX_LIQUID_RIPPLES; i++) {
      float enabled = step(float(i), float(uRippleCount) - 0.5);
      vec4 ripple = uRipples[i];
      vec2 center = ripple.xy * 0.5 + 0.5;
      float age = ripple.z;
      float progress = clamp(age / 2.8, 0.0, 1.0);
      float dist = distance(uv, center);
      float radius = age * 0.22;
      float envelope = exp(-pow(dist - radius, 2.0) * 86.0) * (1.0 - progress);
      float wave = sin((dist - radius) * 58.0) * envelope * ripple.w;
      height += wave * enabled;
    }

    return height;
  }

  void main() {
    vUv = uv;
    vPos = position;
    vec3 transformed = position;
    transformed.z += sin((uv.x + uv.y) * 12.0 + uv.x * 5.0) * 0.08;
    transformed.z += liquidHeight(uv) * (0.32 + uRippleIntensity * 0.12);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
  }
`;

const backdropFragmentShader = `
  #define MAX_LIQUID_RIPPLES 8

  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;
  uniform vec4 uRipples[MAX_LIQUID_RIPPLES];
  uniform int uRippleCount;
  uniform float uRippleIntensity;
  uniform vec3 uBlue;
  uniform vec3 uAqua;
  uniform vec3 uIvory;
  varying vec2 vUv;
  varying vec3 vPos;

  float glow(vec2 uv, vec2 center, float radius) {
    vec2 delta = uv - center;
    return exp(-dot(delta, delta) / max(radius * radius, 0.001));
  }

  float beam(vec2 uv, float center, float width, float slope) {
    float line = abs(uv.x - center - uv.y * slope);
    float core = smoothstep(width, 0.0, line);
    float falloff = smoothstep(0.0, 0.18, uv.y) * (1.0 - smoothstep(0.72, 1.0, uv.y));
    return core * falloff;
  }

  float liquidHeight(vec2 uv) {
    float height = 0.0;

    for (int i = 0; i < MAX_LIQUID_RIPPLES; i++) {
      float enabled = step(float(i), float(uRippleCount) - 0.5);
      vec4 ripple = uRipples[i];
      vec2 center = ripple.xy * 0.5 + 0.5;
      float age = ripple.z;
      float progress = clamp(age / 2.8, 0.0, 1.0);
      float dist = distance(uv, center);
      float radius = age * 0.22;
      float envelope = exp(-pow(dist - radius, 2.0) * 86.0) * (1.0 - progress);
      float wave = sin((dist - radius) * 58.0) * envelope * ripple.w;
      height += wave * enabled;
    }

    return height;
  }

  vec2 liquidOffset(vec2 uv) {
    vec2 offset = vec2(0.0);

    for (int i = 0; i < MAX_LIQUID_RIPPLES; i++) {
      float enabled = step(float(i), float(uRippleCount) - 0.5);
      vec4 ripple = uRipples[i];
      vec2 center = ripple.xy * 0.5 + 0.5;
      vec2 delta = uv - center;
      float dist = max(length(delta), 0.001);
      float age = ripple.z;
      float progress = clamp(age / 2.8, 0.0, 1.0);
      float radius = age * 0.22;
      float envelope = exp(-pow(dist - radius, 2.0) * 88.0) * (1.0 - progress);
      float wave = cos((dist - radius) * 58.0) * envelope * ripple.w;
      offset += (delta / dist) * wave * 0.032 * enabled;
    }

    return offset;
  }

  void main() {
    vec2 baseUv = vUv;
    float liquid = liquidHeight(baseUv);
    vec2 uv = baseUv + liquidOffset(baseUv);
    vec2 pointer = uPointer * vec2(0.12, 0.08);
    vec2 drift = vec2(sin(uTime * 0.12), cos(uTime * 0.09)) * 0.055;

    float blueGlow = glow(uv, vec2(0.68, 0.36) + drift + pointer, 0.42);
    float aquaGlow = glow(uv, vec2(0.78, 0.68) - drift * 0.7, 0.36);
    float pearlGlow = glow(uv, vec2(0.28, 0.58) - pointer * 0.8, 0.52);
    float goldGlow = glow(uv, vec2(0.46, 0.22) + drift * 0.4, 0.48);

    float shafts = beam(uv, 0.24, 0.028, 0.2) + beam(uv, 0.62, 0.034, -0.16);
    shafts += beam(uv, 0.82, 0.022, -0.28) * 0.7;

    float scan = sin((uv.y + uScroll * 0.42) * 120.0 + uTime * 0.8) * 0.012;
    float haze = smoothstep(0.0, 0.86, uv.y) * 0.18 + smoothstep(0.0, 1.0, uScroll) * 0.08;

    vec3 base = mix(uIvory, uBlue, blueGlow * 0.34 + shafts * 0.18);
    base = mix(base, uAqua, aquaGlow * 0.28);
    base += vec3(1.0, 0.82, 0.52) * goldGlow * 0.08;
    base += vec3(0.58, 0.74, 1.0) * shafts * 0.16;
    base += vec3(scan);
    base = mix(base, vec3(1.0), pearlGlow * 0.2 + haze);
    base += vec3(0.34, 0.74, 1.0) * abs(liquid) * (0.42 + uRippleIntensity * 0.22);
    base.r += max(liquid, 0.0) * 0.06;
    base.b += max(-liquid, 0.0) * 0.08;

    float alpha = 0.74 + blueGlow * 0.1 + shafts * 0.12 + abs(liquid) * 0.28;
    gl_FragColor = vec4(base, alpha);
  }
`;

const shaftVertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 transformed = position;
    transformed.x += sin(uv.y * 7.0) * 0.025;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
  }
`;

const shaftFragmentShader = `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float core = smoothstep(0.5, 0.04, abs(vUv.x - 0.5));
    float soft = smoothstep(0.5, 0.0, abs(vUv.x - 0.5));
    float fadeIn = smoothstep(0.0, 0.2, vUv.y);
    float fadeOut = 1.0 - smoothstep(0.62, 1.0, vUv.y);
    float ripple = sin(vUv.y * 18.0 + uTime * 0.8 + uPointer.x * 1.2) * 0.08;
    float scrollPulse = 0.82 + smoothstep(0.08, 0.82, uScroll) * 0.28;
    float alpha = (core * 0.72 + soft * 0.24 + ripple) * fadeIn * fadeOut * uOpacity * scrollPulse;
    gl_FragColor = vec4(uColor, max(alpha, 0.0));
  }
`;

const hazeVertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const hazeFragmentShader = `
  uniform float uTime;
  uniform float uScroll;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  float circle(vec2 uv, vec2 center, float radius) {
    vec2 delta = uv - center;
    return exp(-dot(delta, delta) / max(radius * radius, 0.001));
  }

  void main() {
    float a = circle(vUv, vec2(0.5 + sin(uTime * 0.08) * 0.06, 0.48), 0.42);
    a += circle(vUv, vec2(0.72, 0.38 + cos(uTime * 0.07) * 0.04), 0.3) * 0.6;
    a *= uOpacity * (0.74 + uScroll * 0.34);
    gl_FragColor = vec4(uColor, a);
  }
`;

const liquidSurfaceVertexShader = `
  #define MAX_LIQUID_RIPPLES 8

  uniform float uTime;
  uniform vec4 uRipples[MAX_LIQUID_RIPPLES];
  uniform int uRippleCount;
  uniform float uRippleIntensity;
  varying vec2 vUv;
  varying float vLiquid;

  float liquidHeight(vec2 uv) {
    float height = 0.0;

    for (int i = 0; i < MAX_LIQUID_RIPPLES; i++) {
      float enabled = step(float(i), float(uRippleCount) - 0.5);
      vec4 ripple = uRipples[i];
      vec2 center = ripple.xy * 0.5 + 0.5;
      float age = ripple.z;
      float progress = clamp(age / 2.8, 0.0, 1.0);
      float dist = distance(uv, center);
      float radius = age * 0.24;
      float envelope = exp(-pow(dist - radius, 2.0) * 96.0) * (1.0 - progress);
      height += sin((dist - radius) * 64.0) * envelope * ripple.w * enabled;
    }

    return height;
  }

  vec2 liquidOffset(vec2 uv) {
    vec2 offset = vec2(0.0);

    for (int i = 0; i < MAX_LIQUID_RIPPLES; i++) {
      float enabled = step(float(i), float(uRippleCount) - 0.5);
      vec4 ripple = uRipples[i];
      vec2 center = ripple.xy * 0.5 + 0.5;
      vec2 delta = uv - center;
      float dist = max(length(delta), 0.001);
      float age = ripple.z;
      float progress = clamp(age / 2.8, 0.0, 1.0);
      float radius = age * 0.24;
      float envelope = exp(-pow(dist - radius, 2.0) * 96.0) * (1.0 - progress);
      float wave = cos((dist - radius) * 64.0) * envelope * ripple.w;
      offset += (delta / dist) * wave * 0.055 * enabled;
    }

    return offset;
  }

  void main() {
    vUv = uv;
    float liquid = liquidHeight(uv);
    vec2 offset = liquidOffset(uv);
    vLiquid = liquid;

    vec3 transformed = position;
    transformed.xy += offset * (1.0 + uRippleIntensity * 0.36);
    transformed.z += liquid * 0.42 + sin((uv.x * 5.0 + uv.y * 3.0) + uTime * 0.36) * 0.018;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
  }
`;

const liquidSurfaceFragmentShader = `
  #define MAX_LIQUID_RIPPLES 8

  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec4 uRipples[MAX_LIQUID_RIPPLES];
  uniform int uRippleCount;
  uniform float uRippleIntensity;
  varying vec2 vUv;
  varying float vLiquid;

  float liquidHeight(vec2 uv) {
    float height = 0.0;

    for (int i = 0; i < MAX_LIQUID_RIPPLES; i++) {
      float enabled = step(float(i), float(uRippleCount) - 0.5);
      vec4 ripple = uRipples[i];
      vec2 center = ripple.xy * 0.5 + 0.5;
      float age = ripple.z;
      float progress = clamp(age / 2.8, 0.0, 1.0);
      float dist = distance(uv, center);
      float radius = age * 0.24;
      float envelope = exp(-pow(dist - radius, 2.0) * 96.0) * (1.0 - progress);
      height += sin((dist - radius) * 64.0) * envelope * ripple.w * enabled;
    }

    return height;
  }

  vec2 liquidOffset(vec2 uv) {
    vec2 offset = vec2(0.0);

    for (int i = 0; i < MAX_LIQUID_RIPPLES; i++) {
      float enabled = step(float(i), float(uRippleCount) - 0.5);
      vec4 ripple = uRipples[i];
      vec2 center = ripple.xy * 0.5 + 0.5;
      vec2 delta = uv - center;
      float dist = max(length(delta), 0.001);
      float age = ripple.z;
      float progress = clamp(age / 2.8, 0.0, 1.0);
      float radius = age * 0.24;
      float envelope = exp(-pow(dist - radius, 2.0) * 96.0) * (1.0 - progress);
      float wave = cos((dist - radius) * 64.0) * envelope * ripple.w;
      offset += (delta / dist) * wave * 0.05 * enabled;
    }

    return offset;
  }

  void main() {
    vec2 offset = liquidOffset(vUv);
    vec2 uv = vUv + offset + uPointer * 0.012;
    float liquid = liquidHeight(vUv) + vLiquid * 0.48;
    float caustic =
      sin((uv.x + offset.x) * 72.0 + uTime * 0.9) *
      sin((uv.y - offset.y) * 58.0 - uTime * 0.62);
    caustic = smoothstep(0.52, 1.0, caustic * 0.5 + 0.5);

    float ring = smoothstep(0.002, 0.11, abs(liquid));
    float veil = smoothstep(0.0, 0.25, uv.y) * (1.0 - smoothstep(0.76, 1.0, uv.y));
    vec3 glass = vec3(0.62, 0.9, 1.0) * ring;
    glass += vec3(1.0, 0.9, 0.68) * caustic * 0.22;
    glass.r += max(liquid, 0.0) * 0.24;
    glass.b += max(-liquid, 0.0) * 0.3;

    float alpha = (ring * 0.48 + caustic * 0.09 + uRippleIntensity * 0.05) * veil;
    gl_FragColor = vec4(glass, alpha);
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

const seeded = (index: number, salt = 0) => {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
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

const detectQualityTier = (): QualityTier => {
  if (typeof window === "undefined") {
    return "balanced";
  }

  const nav = window.navigator as Navigator & { deviceMemory?: number };
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const narrow = window.innerWidth < 780;
  const memory = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  const dpr = window.devicePixelRatio || 1;

  if (coarsePointer || narrow || memory <= 4 || cores <= 4) {
    return "mobile";
  }

  if (window.innerWidth >= 1180 && memory >= 8 && cores >= 8 && dpr <= 2.25) {
    return "high";
  }

  return "balanced";
};

const lowerQuality = (tier: QualityTier): QualityTier => {
  if (tier === "high") {
    return "balanced";
  }

  if (tier === "balanced") {
    return "mobile";
  }

  return "mobile";
};

function useScrollTarget() {
  const targetRef = useRef(0);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const travel = Math.max(window.innerHeight * 1.4, 1);
        targetRef.current = THREE.MathUtils.clamp(window.scrollY / travel, 0, 1);
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return targetRef;
}

function LiquidPointerController({
  liquidField,
  quality,
}: Readonly<{
  liquidField: MutableRefObject<LiquidRippleFieldState>;
  quality: QualitySettings;
}>) {
  useEffect(() => {
    const resolvePointer = (event: PointerEvent) => ({
      x: (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1,
      y: -(event.clientY / Math.max(window.innerHeight, 1)) * 2 + 1,
    });

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" && !event.isPrimary) {
        return;
      }

      const { x, y } = resolvePointer(event);
      const field = liquidField.current;
      const now = performance.now() / 1000;
      const dx = x - field.pointer.x;
      const dy = y - field.pointer.y;
      const speed = Math.hypot(dx, dy);
      const minDelay = quality.tier === "mobile" ? 0.085 : 0.038;
      const minSpeed = quality.tier === "mobile" ? 0.018 : 0.008;

      field.velocity.set(dx, dy);
      field.pointer.set(x, y);

      if (speed < minSpeed || now - field.lastSpawn < minDelay) {
        return;
      }

      field.lastSpawn = now;
      pushLiquidRipple(
        liquidField,
        x,
        y,
        THREE.MathUtils.clamp(speed * (quality.tier === "mobile" ? 4.2 : 6.2), 0.14, 1),
        quality,
      );
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === "touch" && !event.isPrimary) {
        return;
      }

      const { x, y } = resolvePointer(event);
      const field = liquidField.current;
      field.pointer.set(x, y);
      field.lastSpawn = performance.now() / 1000;
      pushLiquidRipple(liquidField, x, y, quality.tier === "mobile" ? 0.62 : 0.9, quality);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [liquidField, quality]);

  useFrame((_, delta) => {
    const field = liquidField.current;
    let energy = 0;

    field.ripples.forEach((ripple) => {
      ripple.age += delta;
      const remaining = Math.max(1 - ripple.age / ripple.life, 0);
      energy += remaining * ripple.strength;
    });

    field.ripples = field.ripples.filter((ripple) => ripple.age < ripple.life);
    field.intensity = THREE.MathUtils.damp(
      field.intensity,
      THREE.MathUtils.clamp(energy, 0, 1),
      quality.tier === "mobile" ? 4.2 : 5.6,
      delta,
    );
  });

  return null;
}

function ShaderBackdrop({
  scrollTarget,
  liquidField,
}: Readonly<{
  scrollTarget: MutableRefObject<number>;
  liquidField: MutableRefObject<LiquidRippleFieldState>;
}>) {
  const scrollValue = useRef(0);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      ...createLiquidRippleUniforms(),
      uBlue: { value: new THREE.Color("#8fb0ff") },
      uAqua: { value: new THREE.Color("#7ee7ff") },
      uIvory: { value: new THREE.Color("#f8f9fb") },
    }),
    [],
  );

  useFrame(({ clock, pointer }, delta) => {
    scrollValue.current = THREE.MathUtils.damp(scrollValue.current, scrollTarget.current, 4.2, delta);
    uniforms.uTime.value = clock.elapsedTime;
    uniforms.uScroll.value = scrollValue.current;
    uniforms.uPointer.value.lerp(pointerVector.set(pointer.x, pointer.y), 0.062);
    setLiquidRippleUniforms(uniforms, liquidField, 1);
  });

  return (
    <mesh position={[1.25, 0.1, -7.4]} scale={[18, 10.2, 1]}>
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

function LiquidRippleSurface({
  liquidField,
  quality,
}: Readonly<{
  liquidField: MutableRefObject<LiquidRippleFieldState>;
  quality: QualitySettings;
}>) {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      ...createLiquidRippleUniforms(),
    }),
    [],
  );

  useFrame(({ clock }, delta) => {
    uniforms.uTime.value = clock.elapsedTime;
    uniforms.uPointer.value.lerp(liquidField.current.pointer, 1 - Math.exp(-8 * delta));
    setLiquidRippleUniforms(uniforms, liquidField, quality.tier === "mobile" ? 0.72 : 1);
  });

  return (
    <mesh
      position={[1.05, 0.02, 1.12]}
      scale={quality.tier === "mobile" ? [10.8, 6.3, 1] : [14.2, 8.1, 1]}
      renderOrder={8}
    >
      <planeGeometry args={[1, 1, 96, 64]} />
      <shaderMaterial
        transparent
        depthTest={false}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
        toneMapped={false}
        uniforms={uniforms}
        vertexShader={liquidSurfaceVertexShader}
        fragmentShader={liquidSurfaceFragmentShader}
      />
    </mesh>
  );
}

function CameraRig({
  scrollTarget,
  quality,
}: Readonly<{ scrollTarget: MutableRefObject<number>; quality: QualitySettings }>) {
  const { camera, pointer } = useThree();
  const scrollValue = useRef(0);
  const target = useRef(new THREE.Vector3(0, 0, 8.4));

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    scrollValue.current = THREE.MathUtils.damp(scrollValue.current, scrollTarget.current, 3.8, delta);
    const tunnel = THREE.MathUtils.smoothstep(scrollValue.current, 0.04, 0.92);
    const pointerStrength = quality.tier === "mobile" ? 0.52 : 0.78;
    const driftX = Math.sin(time * 0.28) * 0.13;
    const driftY = Math.cos(time * 0.2) * 0.09;

    target.current.set(
      pointer.x * pointerStrength + driftX,
      pointer.y * pointerStrength * 0.48 + driftY,
      8.45 - tunnel * 4.05 + Math.sin(time * 0.36) * 0.16 + pointer.y * 0.12,
    );

    camera.position.x = THREE.MathUtils.damp(camera.position.x, target.current.x, 4.2, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, target.current.y, 4.2, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, target.current.z, 3.4, delta);
    camera.lookAt(0.74 + pointer.x * 0.24, pointer.y * 0.16, -1.25 - tunnel * 2.4);
    camera.rotation.z = THREE.MathUtils.damp(
      camera.rotation.z,
      -pointer.x * 0.018 + Math.sin(time * 0.16) * 0.008,
      3.5,
      delta,
    );
  });

  return null;
}

function QrSculpture({
  scrollTarget,
  quality,
  liquidField,
}: Readonly<{
  scrollTarget: MutableRefObject<number>;
  quality: QualitySettings;
  liquidField: MutableRefObject<LiquidRippleFieldState>;
}>) {
  const formValues = useQrStudioStore((state) => state.formValues);
  const design = useQrStudioStore((state) => state.design);
  const payload = useMemo(() => buildQrPayload(formValues), [formValues]);
  const cells = useMemo(() => createMatrix(payload), [payload]);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const scrollValue = useRef(0);
  const materialColor = design.useGradient ? design.gradientTo : design.foregroundColor;

  useFrame(({ clock, pointer }, delta) => {
    const time = clock.elapsedTime;
    const focusX = getSceneFocusX(quality);
    scrollValue.current = THREE.MathUtils.damp(scrollValue.current, scrollTarget.current, 4.6, delta);
    const tunnelBlend = THREE.MathUtils.smoothstep(scrollValue.current, 0.08, 0.86);

    if (groupRef.current) {
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        -0.18 + pointer.y * 0.28 - tunnelBlend * 0.18,
        5.6,
        delta,
      );
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        0.52 + pointer.x * 0.44 + tunnelBlend * 0.26,
        5.6,
        delta,
      );

      groupRef.current.position.x = focusX + Math.sin(time * 0.52) * 0.14 - tunnelBlend * 0.16;
      groupRef.current.position.y = Math.sin(time * 0.38 + 1.2) * 0.18 + tunnelBlend * 0.1;
      groupRef.current.position.z = Math.sin(time * 0.28) * 0.1 + tunnelBlend * 0.75;
      groupRef.current.scale.setScalar(1.18 - tunnelBlend * 0.12);
    }

    if (!meshRef.current) {
      return;
    }

    cells.forEach((cell, index) => {
      const centeredX = cell.x - matrixSize / 2 + 0.5;
      const centeredY = matrixSize / 2 - cell.y - 0.5;
      const radius = Math.hypot(centeredX, centeredY);
      const reconstruct = THREE.MathUtils.smoothstep(
        Math.sin(time * 0.86 + cell.delay * Math.PI * 2 + pointer.x * 0.45 + tunnelBlend * 2.2) *
          0.5 +
          0.5,
        0.12,
        0.88,
      );
      const pulse = Math.sin(time * 1.5 + cell.delay * 7.1 + radius * 0.15) * 0.19;
      const target = cell.active ? 1 : 0.018;
      const ripple = sampleLiquidRippleHeight(
        centeredX / 3.4,
        centeredY / 3.4,
        liquidField,
        quality.tier === "mobile" ? 0.18 : 0.34,
      );
      const scale =
        0.165 * (cell.active ? 0.78 + reconstruct * 0.42 : target) * (1 + Math.abs(ripple) * 0.32);
      const depthArc = tunnelBlend * (radius * 0.045 - 0.24);

      dummy.position.set(
        centeredX * (0.22 + tunnelBlend * 0.014) + ripple * 0.06,
        centeredY * (0.22 + tunnelBlend * 0.014) + ripple * 0.035,
        cell.active ? pulse + depthArc + ripple * 0.72 : -0.26 - tunnelBlend * 0.22 + ripple * 0.18,
      );
      dummy.scale.set(
        scale * (1 - tunnelBlend * 0.16),
        scale * (1 - tunnelBlend * 0.16),
        cell.active ? 0.13 + Math.abs(pulse) * 0.3 + tunnelBlend * 0.1 : 0.008,
      );
      dummy.rotation.z = cell.active ? pulse * 0.36 + tunnelBlend * centeredX * 0.006 : 0;
      dummy.rotation.x = cell.active ? Math.sin(time * 0.8 + cell.delay * 4) * 0.12 + ripple * 0.22 : 0;
      dummy.rotation.y = cell.active ? ripple * 0.18 : 0;

      dummy.updateMatrix();
      meshRef.current?.setMatrixAt(index, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <Float speed={1.55} rotationIntensity={0.36} floatIntensity={0.64}>
      <group ref={groupRef} position={[0, 0.08, 0]} scale={1.18}>
        <instancedMesh ref={meshRef} args={[undefined, undefined, cells.length]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color={materialColor}
            metalness={0.68}
            roughness={0.16}
            emissive={design.useMulticolor ? design.gradientFrom : "#5c82ff"}
            emissiveIntensity={design.useMulticolor ? 0.38 : 0.08}
          />
        </instancedMesh>
        <mesh position={[0, 0, -0.2]}>
          <boxGeometry args={[6.32, 6.32, 0.08]} />
          <meshPhysicalMaterial
            color={design.transparentBackground ? "#f8f9fb" : design.backgroundColor}
            roughness={0.08}
            metalness={0.14}
            transmission={0.26}
            clearcoat={0.78}
            clearcoatRoughness={0.12}
            transparent
            opacity={0.72}
          />
        </mesh>
      </group>
    </Float>
  );
}

function QrTunnel({
  quality,
  scrollTarget,
}: Readonly<{ quality: QualitySettings; scrollTarget: MutableRefObject<number> }>) {
  const formValues = useQrStudioStore((state) => state.formValues);
  const design = useQrStudioStore((state) => state.design);
  const payload = useMemo(() => buildQrPayload(formValues), [formValues]);
  const cells = useMemo(
    () =>
      createMatrix(payload).filter(
        (cell) => cell.active && (cell.x + cell.y) % quality.tunnelDensity === 0,
      ),
    [payload, quality.tunnelDensity],
  );
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const scrollValue = useRef(0);
  const count = cells.length * quality.tunnelRings;
  const focusX = getSceneFocusX(quality);

  useFrame(({ clock, pointer }, delta) => {
    if (!meshRef.current) {
      return;
    }

    const time = clock.elapsedTime;
    scrollValue.current = THREE.MathUtils.damp(scrollValue.current, scrollTarget.current, 4.8, delta);
    const tunnel = THREE.MathUtils.smoothstep(scrollValue.current, 0.04, 0.96);
    const totalDepth = quality.tunnelRings * 0.92;
    let instance = 0;

    for (let ring = 0; ring < quality.tunnelRings; ring += 1) {
      const rawDepth = ring * 0.92 - scrollValue.current * totalDepth * 1.55;
      const wrapped = ((rawDepth % totalDepth) + totalDepth) % totalDepth;
      const z = 1.1 - wrapped;
      const depthRatio = ring / Math.max(quality.tunnelRings - 1, 1);
      const fade =
        THREE.MathUtils.smoothstep(wrapped, 0.12, 1.2) *
        (1 - THREE.MathUtils.smoothstep(wrapped, totalDepth - 1.4, totalDepth));
      const spacing = 0.172 + tunnel * 0.058 + depthRatio * 0.018;
      const layerTwist = tunnel * 0.12 * Math.sin(time * 0.22 + ring * 0.6);

      cells.forEach((cell) => {
        const centeredX = cell.x - matrixSize / 2 + 0.5;
        const centeredY = matrixSize / 2 - cell.y - 0.5;
        const parallax = 1 - depthRatio;
        const scale = (0.055 + depthRatio * 0.018) * (0.74 + fade * 0.5);

        dummy.position.set(
          focusX +
            centeredX * spacing +
            pointer.x * parallax * 0.36 +
            Math.sin(time * 0.16 + ring) * 0.03,
          centeredY * spacing + pointer.y * parallax * 0.22,
          z - 1.35 + tunnel * 0.3,
        );
        dummy.scale.set(scale, scale, 0.012);
        dummy.rotation.z = layerTwist + cell.delay * 0.08;
        dummy.rotation.x = tunnel * 0.04;
        dummy.updateMatrix();
        meshRef.current?.setMatrixAt(instance, dummy.matrix);
        instance += 1;
      });
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} renderOrder={1}>
      <boxGeometry args={[1, 1, 0.08]} />
      <meshBasicMaterial
        color={design.useGradient ? design.gradientFrom : "#dbe6ff"}
        transparent
        opacity={quality.tier === "mobile" ? 0.11 : 0.16}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

function FloatingParticles({
  quality,
  liquidField,
}: Readonly<{
  quality: QualitySettings;
  liquidField: MutableRefObject<LiquidRippleFieldState>;
}>) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: quality.particleCount }, (_, index) => {
        const depth = seeded(index, 0.3);
        const color = getBurstColor(index).clone();

        return {
          x: (seeded(index, 1.1) - 0.5) * 15.8,
          y: (seeded(index, 2.3) - 0.5) * 9.4,
          z: -0.6 - depth * 7.2,
          baseX: (seeded(index, 1.1) - 0.5) * 15.8,
          baseY: (seeded(index, 2.3) - 0.5) * 9.4,
          baseZ: -0.6 - depth * 7.2,
          scale: 0.018 + seeded(index, 3.5) * 0.074,
          speed: 0.24 + seeded(index, 4.7) * 0.72,
          phase: seeded(index, 5.9) * Math.PI * 2,
          depth,
          vx: 0,
          vy: 0,
          vz: 0,
          color,
        };
      }),
    [quality.particleCount],
  );

  useEffect(() => {
    if (!meshRef.current) {
      return;
    }

    particles.forEach((particle, index) => {
      meshRef.current?.setColorAt(index, particle.color);
    });
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [particles]);

  useFrame(({ clock, pointer }, delta) => {
    if (!meshRef.current) {
      return;
    }

    const time = clock.elapsedTime;

    particles.forEach((particle, index) => {
      const pointerDistance = Math.hypot(pointer.x - particle.x / 8, pointer.y - particle.y / 5);
      const ripple = sampleLiquidRippleHeight(
        particle.x / 8,
        particle.y / 5,
        liquidField,
        quality.tier === "mobile" ? 0.16 : 0.28,
      );

      if (pointerDistance < 1.8) {
        const force = (1 - pointerDistance / 1.8) * (quality.tier === "mobile" ? 0.9 : 1.35);
        const angle = Math.atan2(particle.y / 5 - pointer.y, particle.x / 8 - pointer.x);
        particle.vx += Math.cos(angle) * force * delta;
        particle.vy += Math.sin(angle) * force * delta;
      }

      particle.vx += Math.sin(time * particle.speed + particle.phase) * 0.018 * delta;
      particle.vy += Math.cos(time * particle.speed * 0.86 + particle.phase) * 0.014 * delta;
      particle.vz += (Math.sin(time * particle.speed * 0.62 + index) * 0.012 + ripple * 0.24) * delta;
      particle.vx *= 0.965;
      particle.vy *= 0.965;
      particle.vz *= 0.965;

      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.z += particle.vz;
      particle.x = THREE.MathUtils.damp(
        particle.x,
        particle.baseX + Math.sin(time * 0.12 + particle.phase) * 0.34 + pointer.x * particle.depth * 0.44,
        0.42,
        delta,
      );
      particle.y = THREE.MathUtils.damp(
        particle.y,
        particle.baseY + Math.cos(time * 0.1 + particle.phase) * 0.26 + pointer.y * particle.depth * 0.28,
        0.42,
        delta,
      );
      particle.z = THREE.MathUtils.damp(
        particle.z,
        particle.baseZ + Math.sin(time * 0.16 + particle.phase) * 0.24,
        0.36,
        delta,
      );

      const scale =
        particle.scale * (0.78 + Math.sin(time * particle.speed * 2 + index) * 0.22) *
        (1 + Math.abs(ripple) * 0.42);
      dummy.position.set(particle.x + ripple * 0.18, particle.y + ripple * 0.12, particle.z + ripple * 0.52);
      dummy.scale.setScalar(scale);
      dummy.rotation.set(time * particle.speed * 0.3, time * particle.speed * 0.5, particle.phase);
      dummy.updateMatrix();
      meshRef.current?.setMatrixAt(index, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, particles.length]} renderOrder={2}>
      <octahedronGeometry args={[1, 0]} />
      <meshBasicMaterial
        vertexColors
        transparent
        opacity={quality.tier === "mobile" ? 0.38 : 0.5}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

function ParticleTrails({
  quality,
  scrollTarget,
}: Readonly<{ quality: QualitySettings; scrollTarget: MutableRefObject<number> }>) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const trails = useMemo<Trail[]>(
    () =>
      Array.from({ length: quality.trailCount }, (_, index) => ({
        x: (seeded(index, 7.2) - 0.5) * 12.4,
        y: (seeded(index, 8.4) - 0.5) * 7.2,
        z: -0.8 - seeded(index, 9.6) * 6.6,
        length: 0.48 + seeded(index, 10.8) * 1.15,
        width: 0.012 + seeded(index, 11.1) * 0.026,
        speed: 0.42 + seeded(index, 12.3) * 0.88,
        phase: seeded(index, 13.5) * Math.PI * 2,
        angle: seeded(index, 14.7) * Math.PI,
      })),
    [quality.trailCount],
  );
  const lastPointer = useRef(new THREE.Vector2(0, 0));
  const scrollValue = useRef(0);
  const scrollVelocity = useRef(0);

  useFrame(({ clock, pointer }, delta) => {
    if (!meshRef.current) {
      return;
    }

    const time = clock.elapsedTime;
    const previousScroll = scrollValue.current;
    scrollValue.current = THREE.MathUtils.damp(scrollValue.current, scrollTarget.current, 4.8, delta);
    scrollVelocity.current = THREE.MathUtils.damp(
      scrollVelocity.current,
      Math.abs(scrollValue.current - previousScroll) / Math.max(delta, 0.016),
      5,
      delta,
    );

    const pointerSpeed = pointerVector
      .set(pointer.x - lastPointer.current.x, pointer.y - lastPointer.current.y)
      .length();
    lastPointer.current.set(pointer.x, pointer.y);

    trails.forEach((trail, index) => {
      const depth = THREE.MathUtils.clamp(Math.abs(trail.z) / 7, 0, 1);
      const speedBoost = 1 + pointerSpeed * 8 + scrollVelocity.current * 2.2;
      const drift = time * trail.speed * 0.28 + scrollValue.current * 4.2;
      const angle = trail.angle + Math.sin(time * 0.2 + trail.phase) * 0.26 + pointer.x * 0.18;

      dummy.position.set(
        trail.x + Math.sin(drift + trail.phase) * 0.7 + pointer.x * (1 - depth) * 0.54,
        trail.y + Math.cos(drift * 0.86 + trail.phase) * 0.42 + pointer.y * (1 - depth) * 0.32,
        trail.z + Math.sin(drift * 0.7 + index) * 0.14,
      );
      dummy.scale.set(trail.length * speedBoost, trail.width * (1 + pointerSpeed * 3), 0.018);
      dummy.rotation.set(0, 0, angle);
      dummy.updateMatrix();
      meshRef.current?.setMatrixAt(index, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, trails.length]} renderOrder={3}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial
        color="#c8dcff"
        transparent
        opacity={quality.tier === "mobile" ? 0.12 : 0.18}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

function FloatingQrFragments({
  quality,
  scrollTarget,
}: Readonly<{ quality: QualitySettings; scrollTarget: MutableRefObject<number> }>) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const scrollValue = useRef(0);
  const fragments = useMemo<Fragment[]>(
    () =>
      Array.from({ length: quality.fragmentCount }, (_, index) => {
        const edge = Math.floor(seeded(index, 15.2) * 4);
        const outside = 4.6 + seeded(index, 16.4) * 2.8;
        const x = edge === 0 ? -outside : edge === 1 ? outside : (seeded(index, 17.6) - 0.5) * 12;
        const y = edge === 2 ? outside * 0.62 : edge === 3 ? -outside * 0.62 : (seeded(index, 18.8) - 0.5) * 7.4;

        return {
          x,
          y,
          z: 1.2 - seeded(index, 19.1) * 5.2,
          scale: 0.22 + seeded(index, 20.3) * 0.58,
          speed: 0.18 + seeded(index, 21.5) * 0.42,
          phase: seeded(index, 22.7) * Math.PI * 2,
          edge,
          rotation: new THREE.Euler(
            seeded(index, 23.9) * 0.7,
            seeded(index, 24.1) * 0.8,
            seeded(index, 25.3) * Math.PI,
          ),
        };
      }),
    [quality.fragmentCount],
  );

  useFrame(({ clock, pointer }, delta) => {
    if (!meshRef.current) {
      return;
    }

    const time = clock.elapsedTime;
    scrollValue.current = THREE.MathUtils.damp(scrollValue.current, scrollTarget.current, 4.2, delta);

    fragments.forEach((fragment, index) => {
      const depth = THREE.MathUtils.clamp((fragment.z + 4) / 5.2, 0, 1);
      const parallax = 0.36 + depth * 0.64;
      dummy.position.set(
        fragment.x + pointer.x * parallax * 0.9 + Math.sin(time * fragment.speed + fragment.phase) * 0.16,
        fragment.y + pointer.y * parallax * 0.54 + Math.cos(time * fragment.speed + fragment.phase) * 0.12,
        fragment.z + scrollValue.current * (0.8 + depth * 1.2),
      );
      dummy.scale.set(fragment.scale, fragment.scale, 0.045);
      dummy.rotation.set(
        fragment.rotation.x + Math.sin(time * fragment.speed + index) * 0.08,
        fragment.rotation.y + pointer.x * 0.08,
        fragment.rotation.z + time * fragment.speed * 0.08,
      );
      dummy.updateMatrix();
      meshRef.current?.setMatrixAt(index, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, fragments.length]} renderOrder={4}>
      <boxGeometry args={[1, 1, 0.08]} />
      <meshStandardMaterial
        color="#f8fbff"
        emissive="#9fb8ff"
        emissiveIntensity={0.16}
        metalness={0.44}
        roughness={0.2}
        transparent
        opacity={quality.tier === "mobile" ? 0.16 : 0.22}
        depthWrite={false}
      />
    </instancedMesh>
  );
}

function LightShaft({
  index,
  scrollTarget,
}: Readonly<{ index: number; scrollTarget: MutableRefObject<number> }>) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const scrollValue = useRef(0);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uColor: {
        value: new THREE.Color(index % 3 === 0 ? "#dfe8ff" : index % 3 === 1 ? "#9fefff" : "#ffe2a8"),
      },
      uOpacity: { value: 0.13 + seeded(index, 29.5) * 0.11 },
    }),
    [index],
  );
  const x = -5.6 + seeded(index, 26.1) * 11.2;
  const y = -1.4 + seeded(index, 27.3) * 3.2;
  const z = -4.8 - seeded(index, 28.5) * 3.8;
  const rotationZ = -0.42 + seeded(index, 29.7) * 0.84;
  const scaleY = 4.2 + seeded(index, 30.9) * 2.8;

  useFrame(({ clock, pointer }, delta) => {
    scrollValue.current = THREE.MathUtils.damp(scrollValue.current, scrollTarget.current, 4.2, delta);
    uniforms.uTime.value = clock.elapsedTime + index * 0.7;
    uniforms.uScroll.value = scrollValue.current;
    uniforms.uPointer.value.lerp(pointerVector.set(pointer.x, pointer.y), 0.08);
  });

  return (
    <mesh position={[x, y, z]} rotation={[0, 0, rotationZ]} scale={[1.2, scaleY, 1]} renderOrder={0}>
      <planeGeometry args={[1, 1, 1, 32]} />
      <shaderMaterial
        ref={materialRef}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
        toneMapped={false}
        uniforms={uniforms}
        vertexShader={shaftVertexShader}
        fragmentShader={shaftFragmentShader}
      />
    </mesh>
  );
}

function VolumetricLightShafts({
  quality,
  scrollTarget,
}: Readonly<{ quality: QualitySettings; scrollTarget: MutableRefObject<number> }>) {
  return (
    <group>
      {Array.from({ length: quality.beamCount }, (_, index) => (
        <LightShaft key={index} index={index} scrollTarget={scrollTarget} />
      ))}
    </group>
  );
}

function HazePlane({
  index,
  scrollTarget,
}: Readonly<{ index: number; scrollTarget: MutableRefObject<number> }>) {
  const scrollValue = useRef(0);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uColor: { value: new THREE.Color(index % 2 === 0 ? "#f8fbff" : "#cde8ff") },
      uOpacity: { value: index === 0 ? 0.12 : 0.08 },
    }),
    [index],
  );

  useFrame(({ clock }, delta) => {
    scrollValue.current = THREE.MathUtils.damp(scrollValue.current, scrollTarget.current, 3.4, delta);
    uniforms.uTime.value = clock.elapsedTime + index * 1.4;
    uniforms.uScroll.value = scrollValue.current;
  });

  return (
    <mesh position={[0.8 - index * 1.2, -0.1 + index * 0.28, -3.2 - index * 2.2]} scale={[9.2, 5.2, 1]}>
      <planeGeometry args={[1, 1, 32, 32]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
        uniforms={uniforms}
        vertexShader={hazeVertexShader}
        fragmentShader={hazeFragmentShader}
      />
    </mesh>
  );
}

function DepthHaze({ scrollTarget }: Readonly<{ scrollTarget: MutableRefObject<number> }>) {
  return (
    <>
      <HazePlane index={0} scrollTarget={scrollTarget} />
      <HazePlane index={1} scrollTarget={scrollTarget} />
    </>
  );
}

function CtaParticleBurst({ quality }: Readonly<{ quality: QualitySettings }>) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const particlesRef = useRef<BurstParticle[]>(
    Array.from({ length: quality.burstCount }, (_, index) => ({
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 1,
      scale: 0,
      spin: seeded(index, 33.7) * Math.PI * 2,
      color: getBurstColor(index).clone(),
    })),
  );
  const cursorRef = useRef(0);

  useEffect(() => {
    particlesRef.current = Array.from({ length: quality.burstCount }, (_, index) => ({
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 1,
      scale: 0,
      spin: seeded(index, 33.7) * Math.PI * 2,
      color: getBurstColor(index).clone(),
    }));
  }, [quality.burstCount]);

  useEffect(() => {
    if (!meshRef.current) {
      return;
    }

    particlesRef.current.forEach((particle, index) => {
      meshRef.current?.setColorAt(index, particle.color);
    });
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [quality.burstCount]);

  useEffect(() => {
    const handleBurst = (event: Event) => {
      const { x, y, intensity } = (event as CustomEvent<CinematicBurstDetail>).detail;
      const nx = (x / window.innerWidth) * 2 - 1;
      const ny = -(y / window.innerHeight) * 2 + 1;
      const originX = nx * 3.4;
      const originY = ny * 2.1;
      const spawnCount = Math.min(
        Math.round((quality.tier === "mobile" ? 18 : 30) * intensity),
        particlesRef.current.length,
      );

      for (let offset = 0; offset < spawnCount; offset += 1) {
        const index = (cursorRef.current + offset) % particlesRef.current.length;
        const particle = particlesRef.current[index];
        if (!particle) {
          continue;
        }
        const angle = (offset / spawnCount) * Math.PI * 2 + seeded(offset, Date.now() * 0.0001) * 0.8;
        const speed = (0.8 + seeded(offset, 34.9) * 1.3) * intensity;
        const lift = 0.24 + seeded(offset, 35.1) * 0.48;

        particle.x = originX;
        particle.y = originY;
        particle.z = 1.1 + seeded(offset, 35.6) * 0.5;
        particle.vx = Math.cos(angle) * speed;
        particle.vy = Math.sin(angle) * speed * 0.72 + lift;
        particle.vz = -0.25 - seeded(offset, 36.3) * 1.1;
        particle.life = 0.95 + seeded(offset, 36.8) * 0.38;
        particle.maxLife = particle.life;
        particle.scale = 0.035 + seeded(offset, 37.2) * 0.06;
        particle.spin = angle;
        particle.color.copy(getBurstColor(offset + cursorRef.current));
        meshRef.current?.setColorAt(index, particle.color);
      }

      cursorRef.current = (cursorRef.current + spawnCount) % particlesRef.current.length;
      if (meshRef.current?.instanceColor) {
        meshRef.current.instanceColor.needsUpdate = true;
      }
    };

    window.addEventListener(CINEMATIC_BURST_EVENT, handleBurst);

    return () => {
      window.removeEventListener(CINEMATIC_BURST_EVENT, handleBurst);
    };
  }, [quality.tier]);

  useFrame((_, delta) => {
    if (!meshRef.current) {
      return;
    }

    particlesRef.current.forEach((particle, index) => {
      if (particle.life <= 0) {
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        meshRef.current?.setMatrixAt(index, dummy.matrix);
        return;
      }

      particle.life -= delta;
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.z += particle.vz * delta;
      particle.vx *= 0.986;
      particle.vy = particle.vy * 0.986 - 0.22 * delta;
      particle.vz *= 0.992;

      const progress = 1 - particle.life / particle.maxLife;
      const fade = Math.sin((1 - progress) * Math.PI);
      dummy.position.set(particle.x, particle.y, particle.z);
      dummy.scale.setScalar(particle.scale * fade);
      dummy.rotation.set(progress * Math.PI * 1.4, particle.spin + progress * 2.2, particle.spin);
      dummy.updateMatrix();
      meshRef.current?.setMatrixAt(index, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, quality.burstCount]} renderOrder={5}>
      <octahedronGeometry args={[1, 0]} />
      <meshBasicMaterial
        vertexColors
        transparent
        opacity={0.78}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

function SceneLights() {
  const keyLightRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const spotRef = useRef<THREE.SpotLight>(null);

  useFrame(({ clock, pointer }, delta) => {
    const time = clock.elapsedTime;

    if (keyLightRef.current) {
      keyLightRef.current.position.x = THREE.MathUtils.damp(
        keyLightRef.current.position.x,
        -4.2 + pointer.x * 2.4,
        4,
        delta,
      );
      keyLightRef.current.position.y = THREE.MathUtils.damp(
        keyLightRef.current.position.y,
        3.8 + pointer.y * 1.8,
        4,
        delta,
      );
      keyLightRef.current.intensity = 5.8 + Math.sin(time * 0.24) * 0.6;
    }

    if (rimLightRef.current) {
      rimLightRef.current.position.x = 4.4 - pointer.x * 2.1;
      rimLightRef.current.position.y = -2.4 - pointer.y * 1.2;
    }

    if (spotRef.current) {
      spotRef.current.position.x = pointer.x * 1.4;
      spotRef.current.position.y = 4.2 + pointer.y * 0.6;
      spotRef.current.intensity = 5.2 + Math.abs(pointer.x) * 1.2;
    }
  });

  return (
    <>
      <ambientLight intensity={1.08} />
      <hemisphereLight args={["#f8fbff", "#b7c9ff", 1.2]} />
      <directionalLight position={[5, 7, 6]} intensity={2.2} color="#ffffff" />
      <spotLight
        ref={spotRef}
        position={[0, 4.4, 4.2]}
        angle={0.36}
        penumbra={0.8}
        intensity={5.4}
        color="#ffffff"
        distance={18}
        decay={2}
      />
      <pointLight
        ref={keyLightRef}
        position={[-4.2, 3.8, 4]}
        intensity={5.8}
        color="#8fb0ff"
        distance={20}
        decay={2}
      />
      <pointLight
        ref={rimLightRef}
        position={[4.2, -2.2, 3.5]}
        intensity={4.2}
        color="#7ee7ff"
        distance={18}
        decay={2}
      />
      <pointLight position={[0, -2, 0]} intensity={2.2} color="#f8dca8" distance={16} decay={2} />
    </>
  );
}

function CinematicPostProcessing({ quality }: Readonly<{ quality: QualitySettings }>) {
  return (
    <EffectComposer multisampling={quality.tier === "high" ? 4 : 0}>
      <Bloom
        intensity={quality.bloomIntensity}
        luminanceThreshold={0.24}
        luminanceSmoothing={0.68}
        mipmapBlur
        kernelSize={KernelSize.LARGE}
      />
      {quality.depthOfField ? (
        <DepthOfField
          focusDistance={0.025}
          focalLength={0.035}
          bokehScale={quality.tier === "high" ? 1.35 : 0.82}
        />
      ) : (
        <></>
      )}
      <Vignette
        offset={0.22}
        darkness={quality.tier === "mobile" ? 0.26 : 0.38}
        blendFunction={BlendFunction.NORMAL}
      />
    </EffectComposer>
  );
}

export function HeroScene() {
  const reduceMotion = useReducedMotion();
  const scrollTarget = useScrollTarget();
  const liquidField = useRef<LiquidRippleFieldState>(createLiquidRippleField());
  const [qualityTier, setQualityTier] = useState<QualityTier>(() => detectQualityTier());
  const quality = QUALITY[qualityTier];

  useEffect(() => {
    const handleResize = () => {
      setQualityTier((current) => {
        const detected = detectQualityTier();
        return current === "high" && detected !== "high" ? detected : current;
      });
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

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
      data-quality={quality.tier}
      sx={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        background:
          "radial-gradient(circle at 68% 24%, rgba(45,109,255,0.28), transparent 29rem), radial-gradient(circle at 78% 64%, rgba(126,231,255,0.22), transparent 29rem), radial-gradient(circle at 36% 72%, rgba(248,220,168,0.16), transparent 27rem), linear-gradient(180deg, rgba(250,251,253,0.96), rgba(239,243,249,0.88))",
      }}
    >
      <Canvas
        dpr={quality.dpr}
        gl={{
          antialias: quality.tier !== "mobile",
          alpha: true,
          powerPreference: "high-performance",
          stencil: false,
        }}
        camera={{ position: [0, 0, 8.4], fov: quality.tier === "mobile" ? 48 : 42 }}
        style={{ touchAction: "pan-y" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.04;
          gl.outputColorSpace = THREE.SRGBColorSpace;
        }}
      >
        <PerspectiveCamera makeDefault position={[0, 0, 8.4]} fov={quality.tier === "mobile" ? 48 : 42} />
        <fogExp2 attach="fog" args={["#eff5ff", quality.fogDensity]} />
        <PerformanceMonitor onDecline={() => setQualityTier((current) => lowerQuality(current))} />
        <LiquidPointerController liquidField={liquidField} quality={quality} />
        <CameraRig scrollTarget={scrollTarget} quality={quality} />
        <SceneLights />
        <Suspense fallback={null}>
          <ShaderBackdrop scrollTarget={scrollTarget} liquidField={liquidField} />
          <DepthHaze scrollTarget={scrollTarget} />
          <VolumetricLightShafts quality={quality} scrollTarget={scrollTarget} />
          <QrTunnel quality={quality} scrollTarget={scrollTarget} />
          <ParticleTrails quality={quality} scrollTarget={scrollTarget} />
          <FloatingParticles quality={quality} liquidField={liquidField} />
          <FloatingQrFragments quality={quality} scrollTarget={scrollTarget} />
          <QrSculpture quality={quality} scrollTarget={scrollTarget} liquidField={liquidField} />
          <LiquidRippleSurface liquidField={liquidField} quality={quality} />
          <CtaParticleBurst quality={quality} />
          {quality.shadows ? (
            <ContactShadows
              position={[0, -3.8, 0]}
              opacity={0.24}
              width={9}
              height={9}
              blur={3.2}
              far={8}
            />
          ) : null}
        </Suspense>
        <CinematicPostProcessing quality={quality} />
      </Canvas>
    </Box>
  );
}
