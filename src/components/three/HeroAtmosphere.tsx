"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useIsTouchDevice, useReducedMotion } from "@/hooks/useReducedMotion";

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  attribute float aScale;
  attribute float aPhase;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.42 + aPhase) * 0.16;
    pos.x += cos(uTime * 0.31 + aPhase * 1.3) * 0.12 + uPointer.x * 0.35 * (pos.z + 2.0) * 0.2;
    pos.y += uPointer.y * 0.25 * (pos.z + 2.0) * 0.2;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aScale * (180.0 / max(-mvPosition.z, 1.0));

    float twinkle = 0.55 + 0.45 * sin(uTime * 1.8 + aPhase * 3.1);
    vAlpha = twinkle * 0.7;
  }
`;

const fragmentShader = /* glsl */ `
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    // 4-point diamond star sparkle matching ZYFROST orbital star motif
    float starX = smoothstep(0.08, 0.0, abs(uv.y)) * smoothstep(0.5, 0.0, abs(uv.x));
    float starY = smoothstep(0.08, 0.0, abs(uv.x)) * smoothstep(0.5, 0.0, abs(uv.y));
    float core = smoothstep(0.28, 0.0, d);
    float intensity = clamp(core + (starX + starY) * 0.85, 0.0, 1.0);

    vec3 iceColor = mix(vec3(0.68, 0.82, 1.0), vec3(1.0), core);
    gl_FragColor = vec4(iceColor, intensity * vAlpha);
  }
`;

function IceGlintParticles({
  pointerRef,
}: {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const matRef = useRef<THREE.ShaderMaterial | null>(null);

  const { positions, scales, phases } = useMemo(() => {
    const count = 88;
    const pos = new Float32Array(count * 3);
    const scl = new Float32Array(count);
    const phs = new Float32Array(count);

    // Deterministic pseudo-random distribution for consistent SSR/hydration stability
    let seed = 2000;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 1.6 + rand() * 4.2;
      pos[i * 3] = Math.cos(angle) * radius * 1.35;
      pos[i * 3 + 1] = (rand() - 0.5) * 4.6;
      pos[i * 3 + 2] = (rand() - 0.5) * 3.0;
      scl[i] = 0.25 + rand() * 0.58;
      phs[i] = rand() * Math.PI * 2;
    }

    return { positions: pos, scales: scl, phases: phs };
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  useFrame((state) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    matRef.current.uniforms.uPointer.value.lerp(
      new THREE.Vector2(pointerRef.current.x, pointerRef.current.y),
      0.06
    );
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export function HeroAtmosphere({
  pointerRef,
}: {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();
  const [inView, setInView] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!mounted || reducedMotion || isTouch) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] opacity-85"
    >
      {inView && (
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 5.5], fov: 46 }}
          gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
        >
          <IceGlintParticles pointerRef={pointerRef} />
        </Canvas>
      )}
    </div>
  );
}
