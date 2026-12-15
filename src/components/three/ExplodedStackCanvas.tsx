"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CRAFT_LAYERS } from "@/data/zyfrost";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface ExplodedStackCanvasProps {
  activeIndex: number;
  spread: number;
  onSelectLayer: (idx: number) => void;
}

const commonVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

// Layer 0: Crystal Pavé Facet Surface Shader (diamond glint + icy Fresnel rim)
const crystalFragment = /* glsl */ `
  uniform float uTime;
  uniform float uActive;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec2 grid = vUv * 18.0;
    vec2 id = floor(grid);
    vec2 gv = fract(grid) - 0.5;
    float rnd = hash21(id);

    // Diamond facet glint
    float facet = smoothstep(0.46, 0.05, max(abs(gv.x), abs(gv.y)));
    float shimmer = pow(0.5 + 0.5 * sin(uTime * 2.2 + rnd * 14.0 + vUv.x * 6.0), 4.0);
    float sparkle = facet * shimmer * (0.45 + 0.55 * rnd);

    // Subtle specular diagonal sweep
    float sweep = smoothstep(0.18, 0.0, abs((vUv.x + vUv.y) - fract(uTime * 0.14) * 2.4));

    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(1.0 - abs(dot(normalize(vNormal), viewDir)), 2.2);

    // Border hairline highlight
    float edge = max(smoothstep(0.47, 0.5, abs(vUv.x - 0.5)), smoothstep(0.47, 0.5, abs(vUv.y - 0.5)));

    vec3 base = mix(vec3(0.04, 0.06, 0.12), vec3(0.10, 0.16, 0.28), uActive);
    vec3 ice = vec3(0.76, 0.88, 1.0);
    vec3 col = base + ice * (sparkle * (0.65 + uActive * 0.65) + sweep * 0.35 + fresnel * 0.35 + edge * (0.4 + uActive * 0.55));

    float alpha = mix(0.76, 0.94, uActive);
    gl_FragColor = vec4(col, alpha);
  }
`;

// Layer 1: Precision Orbital Micro-Lattice Woven Mesh Shader
const latticeFragment = /* glsl */ `
  uniform float uTime;
  uniform float uActive;
  varying vec2 vUv;

  void main() {
    vec2 gridUv = vUv * 26.0;
    vec2 gridDist = abs(fract(gridUv - 0.5) - 0.5) / max(fwidth(gridUv), vec2(0.001));
    float line = 1.0 - min(min(gridDist.x, gridDist.y), 1.0);

    float diag = abs(fract((vUv.x + vUv.y) * 14.0) - 0.5);
    float weave = smoothstep(0.16, 0.0, diag) * 0.35;

    float edge = max(smoothstep(0.475, 0.5, abs(vUv.x - 0.5)), smoothstep(0.475, 0.5, abs(vUv.y - 0.5)));
    float pulse = 0.5 + 0.5 * sin(uTime * 1.4 - (vUv.x + vUv.y) * 5.0);

    vec3 base = vec3(0.05, 0.055, 0.085);
    vec3 wire = mix(vec3(0.48, 0.58, 0.78), vec3(0.82, 0.90, 1.0), uActive);
    vec3 col = base + wire * (line * 0.62 + weave * (0.5 + 0.5 * pulse) + edge * (0.38 + uActive * 0.55));

    float alpha = clamp(0.42 + line * 0.44 + edge * 0.45 + uActive * 0.2, 0.0, 0.92);
    gl_FragColor = vec4(col, alpha);
  }
`;

// Layer 2: Sculpted Bevelled Iridescent Chrome-Obsidian Core (Artefakt Center Cushion Counterpart)
const coreFragment = /* glsl */ `
  uniform float uTime;
  uniform float uActive;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    // 2x2 sculpted cushion pillow chambers
    vec2 cell = fract(vUv * 2.0) - 0.5;
    float pillow = smoothstep(0.5, 0.04, length(cell * 1.15));
    float seam = smoothstep(0.03, 0.0, abs(vUv.x - 0.5)) + smoothstep(0.03, 0.0, abs(vUv.y - 0.5));

    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(1.0 - abs(dot(normalize(vNormal), viewDir)), 1.9);
    float irid = 0.5 + 0.5 * sin(uTime * 0.9 + vUv.x * 4.5 + vUv.y * 3.5);

    vec3 deepCore = vec3(0.06, 0.055, 0.13);
    vec3 chromeViolet = vec3(0.34, 0.31, 0.66);
    vec3 chromeIce = vec3(0.52, 0.68, 0.98);
    vec3 sheen = mix(chromeViolet, chromeIce, irid);

    float edge = max(smoothstep(0.47, 0.5, abs(vUv.x - 0.5)), smoothstep(0.47, 0.5, abs(vUv.y - 0.5)));

    vec3 col = deepCore + sheen * pillow * (0.45 + uActive * 0.45) + vec3(0.75, 0.85, 1.0) * fresnel * (0.32 + uActive * 0.35);
    col = mix(col, vec3(0.02, 0.02, 0.05), clamp(seam * 0.75, 0.0, 0.8));
    col += vec3(0.76, 0.86, 1.0) * edge * (0.28 + uActive * 0.5);

    gl_FragColor = vec4(col, 0.96);
  }
`;

// Layer 3: Translucent Smoked Refractive Optical Substrate
const substrateFragment = /* glsl */ `
  uniform float uTime;
  uniform float uActive;
  varying vec2 vUv;

  void main() {
    float wave = sin(vUv.x * 12.0 + uTime * 0.7) * cos(vUv.y * 12.0 - uTime * 0.5) * 0.5 + 0.5;
    float edge = max(smoothstep(0.475, 0.5, abs(vUv.x - 0.5)), smoothstep(0.475, 0.5, abs(vUv.y - 0.5)));
    vec3 glass = mix(vec3(0.14, 0.17, 0.24), vec3(0.42, 0.56, 0.78), wave * 0.35 + uActive * 0.45);
    vec3 col = glass + vec3(0.84, 0.91, 1.0) * edge * (0.38 + uActive * 0.55);
    float alpha = mix(0.28, 0.56, uActive) + edge * 0.35;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.88));
  }
`;

// Layer 4: Matte Anodized Precision Foundation Baseplate
const baseFragment = /* glsl */ `
  uniform float uActive;
  varying vec2 vUv;

  void main() {
    vec2 centered = abs(vUv - 0.5);
    float edge = max(smoothstep(0.475, 0.5, centered.x), smoothstep(0.475, 0.5, centered.y));
    float crossX = smoothstep(0.006, 0.0, abs(vUv.x - 0.5)) * smoothstep(0.16, 0.0, abs(vUv.y - 0.5));
    float crossY = smoothstep(0.006, 0.0, abs(vUv.y - 0.5)) * smoothstep(0.16, 0.0, abs(vUv.x - 0.5));
    float reticle = clamp(crossX + crossY, 0.0, 1.0);

    vec3 base = mix(vec3(0.06, 0.065, 0.08), vec3(0.13, 0.16, 0.22), uActive);
    vec3 col = base + vec3(0.75, 0.86, 1.0) * (edge * (0.3 + uActive * 0.55) + reticle * (0.35 + uActive * 0.5));
    gl_FragColor = vec4(col, 0.92);
  }
`;

const FRAGMENTS = [
  crystalFragment,
  latticeFragment,
  coreFragment,
  substrateFragment,
  baseFragment,
];

function ExplodedLayerMesh({
  index,
  isActive,
  spread,
  onSelect,
}: {
  index: number;
  isActive: boolean;
  spread: number;
  onSelect: () => void;
}) {
  const meshRef = useRef<THREE.Mesh | null>(null);
  const matRef = useRef<THREE.ShaderMaterial | null>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uActive: { value: isActive ? 1 : 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Layer thicknesses (middle core slab is notably thicker like Artefakt's cushion core)
  const thickness = index === 2 ? 0.28 : index === 4 ? 0.1 : 0.06;
  const size = index === 2 ? 2.52 : 2.6;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      matRef.current.uniforms.uActive.value = THREE.MathUtils.lerp(
        matRef.current.uniforms.uActive.value,
        isActive ? 1 : 0,
        dt * 7
      );
    }

    if (meshRef.current) {
      const baseGap = 0.42 + spread * 0.34;
      const centeredIdx = 2 - index; // 0 at top (+2), 4 at bottom (-2)
      const activeLift = isActive ? 0.12 : 0;
      const floatBob = Math.sin(state.clock.elapsedTime * 1.15 + index * 0.8) * 0.028;
      const targetY = centeredIdx * baseGap + activeLift + floatBob;
      const targetScale = isActive ? 1.045 : 0.985;

      meshRef.current.position.y = THREE.MathUtils.lerp(
        meshRef.current.position.y,
        targetY,
        dt * 6.5
      );
      meshRef.current.scale.x = THREE.MathUtils.lerp(
        meshRef.current.scale.x,
        targetScale,
        dt * 6.5
      );
      meshRef.current.scale.z = THREE.MathUtils.lerp(
        meshRef.current.scale.z,
        targetScale,
        dt * 6.5
      );
    }
  });

  return (
    <mesh
      ref={meshRef}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "";
      }}
    >
      <boxGeometry args={[size, thickness, size]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={commonVertex}
        fragmentShader={FRAGMENTS[index]}
        uniforms={uniforms}
        transparent
        depthWrite={index === 2 || index === 4}
      />
    </mesh>
  );
}

function ExplodedStackRig({
  activeIndex,
  spread,
  onSelectLayer,
}: ExplodedStackCanvasProps) {
  const groupRef = useRef<THREE.Group | null>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const targetRotY = -Math.PI / 4 + state.pointer.x * 0.22;
    const targetRotX = 0.16 - state.pointer.y * 0.12;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      dt * 4
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      dt * 4
    );
  });

  return (
    <group ref={groupRef} rotation={[0.16, -Math.PI / 4, 0]}>
      {CRAFT_LAYERS.map((layer, idx) => (
        <ExplodedLayerMesh
          key={layer.id}
          index={idx}
          isActive={activeIndex === idx}
          spread={spread}
          onSelect={() => onSelectLayer(idx)}
        />
      ))}
    </group>
  );
}

/** Crisp CSS 3D Isometric Fallback when reduced-motion or WebGL unavailable */
function CssIsometricFallback({
  activeIndex,
  onSelectLayer,
}: {
  activeIndex: number;
  onSelectLayer: (idx: number) => void;
}) {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="relative h-64 w-64 sm:h-72 sm:w-72">
        {CRAFT_LAYERS.map((layer, idx) => {
          const active = idx === activeIndex;
          const offset = (idx - 2) * 34;
          return (
            <button
              key={layer.id}
              type="button"
              onClick={() => onSelectLayer(idx)}
              aria-label={`Inspect layer ${layer.index}: ${layer.title}`}
              style={{
                transform: `translate(-50%, calc(-50% + ${offset}px)) rotateX(58deg) rotateZ(-45deg) scale(${
                  active ? 1.06 : 0.96
                })`,
                zIndex: 10 - idx,
              }}
              className={`absolute left-1/2 top-1/2 h-40 w-40 border transition-all duration-500 sm:h-48 sm:w-48 ${
                active
                  ? "border-[#b7d5ff] bg-[#1a2540]/85 shadow-[0_0_32px_rgba(148,188,255,0.35)]"
                  : "border-white/25 bg-[#0b0d14]/70 hover:border-white/55"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}

export function ExplodedStackCanvas({
  activeIndex,
  spread,
  onSelectLayer,
}: ExplodedStackCanvasProps) {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    try {
      const test = document.createElement("canvas");
      const gl = test.getContext("webgl2") || test.getContext("webgl");
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }

    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (reducedMotion || !webglSupported) {
    return (
      <div ref={containerRef} className="h-full w-full">
        <CssIsometricFallback
          activeIndex={activeIndex}
          onSelectLayer={onSelectLayer}
        />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="h-full w-full" data-cursor-label="LAYER">
      {inView && (
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 3.25, 6.65], fov: 35 }}
          gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        >
          <ExplodedStackRig
            activeIndex={activeIndex}
            spread={spread}
            onSelectLayer={onSelectLayer}
          />
        </Canvas>
      )}
    </div>
  );
}
