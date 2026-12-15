"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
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

// Layer 0 (Top): Refined Smoked Sapphire-Obsidian Optical Shell (NO harsh white patches or chunky pixel squares)
const crystalFragment = /* glsl */ `
  uniform float uTime;
  uniform float uActive;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.53);
    return fract(p.x * p.y);
  }

  void main() {
    // Subtle micro-faceted dark carbon-crystal texture (fine, refined, low-noise)
    vec2 microGrid = vUv * 42.0;
    vec2 id = floor(microGrid);
    vec2 gv = fract(microGrid) - 0.5;
    float rnd = hash21(id);
    float microDot = smoothstep(0.32, 0.0, length(gv)) * (0.25 + 0.75 * rnd);

    // Smooth diagonal satin specular sheen (controlled luxury glass highlight)
    float diagCoord = (vUv.x * 0.78 + vUv.y * 0.62);
    float sheenBand = exp(-pow((diagCoord - (0.48 + 0.16 * sin(uTime * 0.35))) * 5.2, 2.0));
    float secondarySheen = exp(-pow((vUv.x - vUv.y + 0.15) * 4.5, 2.0)) * 0.25;

    // Subtle directional lighting shading across top vs side faces
    vec3 n = normalize(vNormal);
    vec3 lightDir = normalize(vec3(-0.45, 0.85, 0.55));
    float diff = 0.55 + 0.45 * max(dot(n, lightDir), 0.0);

    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(1.0 - clamp(abs(dot(n, viewDir)), 0.0, 1.0), 2.8);

    // Crisp restrained 1px architectural perimeter rim
    vec2 dEdge = abs(vUv - 0.5);
    float rim = max(smoothstep(0.482, 0.498, dEdge.x), smoothstep(0.482, 0.498, dEdge.y));

    vec3 deepObsidian = mix(vec3(0.045, 0.06, 0.105), vec3(0.075, 0.105, 0.175), uActive);
    vec3 sapphireTint = vec3(0.32, 0.48, 0.78);
    vec3 silverHighlight = vec3(0.72, 0.82, 0.96);

    vec3 col = deepObsidian * diff;
    col += sapphireTint * (sheenBand * (0.26 + uActive * 0.14) + secondarySheen * 0.22);
    col += silverHighlight * (microDot * (0.08 + sheenBand * 0.14) + fresnel * 0.14);
    col += mix(vec3(0.36, 0.48, 0.68), vec3(0.74, 0.84, 0.98), uActive) * rim * (0.32 + uActive * 0.28);

    // Soft depth vignette toward back corner
    float cornerFade = 1.0 - smoothstep(0.35, 0.85, length(vUv - vec2(0.46, 0.46))) * 0.22;
    col *= cornerFade;

    float alpha = mix(0.84, 0.93, uActive);
    gl_FragColor = vec4(col, alpha);
  }
`;

// Layer 1: Precision Gunmetal Micro-Lattice Mesh (refined dark metallic weave)
const latticeFragment = /* glsl */ `
  uniform float uTime;
  uniform float uActive;
  varying vec2 vUv;

  void main() {
    vec2 gridUv = vUv * 24.0;
    vec2 gridDist = abs(fract(gridUv - 0.5) - 0.5) / max(fwidth(gridUv), vec2(0.002));
    float line = 1.0 - min(min(gridDist.x, gridDist.y), 1.0);

    float diag = abs(fract((vUv.x + vUv.y) * 12.0) - 0.5);
    float weave = smoothstep(0.12, 0.0, diag) * 0.16;

    vec2 dEdge = abs(vUv - 0.5);
    float rim = max(smoothstep(0.482, 0.498, dEdge.x), smoothstep(0.482, 0.498, dEdge.y));

    float subtleSweep = 0.75 + 0.25 * sin(uTime * 0.7 - (vUv.x + vUv.y) * 3.5);
    vec3 base = vec3(0.035, 0.042, 0.068);
    vec3 wire = mix(vec3(0.30, 0.38, 0.54), vec3(0.62, 0.74, 0.94), uActive);

    vec3 col = base + wire * (line * (0.34 + uActive * 0.22) * subtleSweep + weave + rim * (0.28 + uActive * 0.32));
    float alpha = clamp(0.36 + line * 0.34 + rim * 0.38 + uActive * 0.16, 0.0, 0.88);
    gl_FragColor = vec4(col, alpha);
  }
`;

// Layer 2 (Middle Core): Sculpted Bevelled Obsidian-Indigo Satin Cushion Core
const coreFragment = /* glsl */ `
  uniform float uTime;
  uniform float uActive;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec2 cell = fract(vUv * 2.0) - 0.5;
    float pillow = smoothstep(0.52, 0.06, length(cell * 1.12));
    float seam = smoothstep(0.025, 0.0, abs(vUv.x - 0.5)) + smoothstep(0.025, 0.0, abs(vUv.y - 0.5));

    vec3 n = normalize(vNormal);
    vec3 lightDir = normalize(vec3(-0.4, 0.85, 0.6));
    float diff = 0.48 + 0.52 * max(dot(n, lightDir), 0.0);

    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(1.0 - clamp(abs(dot(n, viewDir)), 0.0, 1.0), 2.4);
    float shift = 0.5 + 0.5 * sin(uTime * 0.45 + vUv.x * 3.2 + vUv.y * 2.8);

    vec3 deepCore = vec3(0.048, 0.05, 0.105);
    vec3 indigoSatin = vec3(0.24, 0.26, 0.52);
    vec3 steelBlue = vec3(0.36, 0.48, 0.76);
    vec3 sheen = mix(indigoSatin, steelBlue, shift);

    vec2 dEdge = abs(vUv - 0.5);
    float rim = max(smoothstep(0.482, 0.498, dEdge.x), smoothstep(0.482, 0.498, dEdge.y));

    vec3 col = (deepCore + sheen * pillow * (0.34 + uActive * 0.28)) * diff;
    col += vec3(0.58, 0.70, 0.92) * fresnel * (0.18 + uActive * 0.18);
    col = mix(col, vec3(0.02, 0.022, 0.045), clamp(seam * 0.72, 0.0, 0.75));
    col += vec3(0.56, 0.68, 0.88) * rim * (0.22 + uActive * 0.34);

    gl_FragColor = vec4(col, 0.96);
  }
`;

// Layer 3: Smoked Translucent Refractive Slate Glass
const substrateFragment = /* glsl */ `
  uniform float uTime;
  uniform float uActive;
  varying vec2 vUv;

  void main() {
    float wave = sin(vUv.x * 7.5 + uTime * 0.35) * cos(vUv.y * 7.5 - uTime * 0.25) * 0.5 + 0.5;
    vec2 dEdge = abs(vUv - 0.5);
    float rim = max(smoothstep(0.482, 0.498, dEdge.x), smoothstep(0.482, 0.498, dEdge.y));

    // Soft inter-layer ambient occlusion center shadow from core slab directly above
    float ao = 1.0 - smoothstep(0.55, 0.05, length(vUv - 0.5)) * 0.28;

    vec3 glass = mix(vec3(0.09, 0.11, 0.16), vec3(0.22, 0.30, 0.46), wave * 0.25 + uActive * 0.45) * ao;
    vec3 col = glass + vec3(0.62, 0.74, 0.92) * rim * (0.28 + uActive * 0.36);
    float alpha = mix(0.32, 0.54, uActive) + rim * 0.32;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.84));
  }
`;

// Layer 4 (Bottom): Matte Anodized Graphite-Obsidian Foundation Plate
const baseFragment = /* glsl */ `
  uniform float uActive;
  varying vec2 vUv;

  void main() {
    vec2 centered = abs(vUv - 0.5);
    float rim = max(smoothstep(0.482, 0.498, centered.x), smoothstep(0.482, 0.498, centered.y));
    float crossX = smoothstep(0.005, 0.0, abs(vUv.x - 0.5)) * smoothstep(0.14, 0.0, abs(vUv.y - 0.5));
    float crossY = smoothstep(0.005, 0.0, abs(vUv.y - 0.5)) * smoothstep(0.14, 0.0, abs(vUv.x - 0.5));
    float reticle = clamp(crossX + crossY, 0.0, 1.0);

    // Subtle center ambient shadow cast by layers above
    float ao = 1.0 - smoothstep(0.55, 0.05, length(vUv - 0.5)) * 0.32;

    vec3 base = mix(vec3(0.055, 0.062, 0.082), vec3(0.11, 0.14, 0.20), uActive) * ao;
    vec3 col = base + vec3(0.62, 0.74, 0.92) * (rim * (0.24 + uActive * 0.4) + reticle * (0.22 + uActive * 0.32));
    gl_FragColor = vec4(col, 0.94);
  }
`;

const FRAGMENTS = [
  crystalFragment,
  latticeFragment,
  coreFragment,
  substrateFragment,
  baseFragment,
];

const shadowPlaneVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const shadowPlaneFragment = /* glsl */ `
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5);
    float a = smoothstep(0.5, 0.06, d) * 0.45;
    gl_FragColor = vec4(0.0, 0.01, 0.03, a);
  }
`;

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

  // Cohesive architectural slab proportions (exact matching footprint 2.48x2.48 across all 5 layers)
  const thickness = [0.052, 0.036, 0.21, 0.044, 0.072][index];
  const size = 2.48;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      matRef.current.uniforms.uActive.value = THREE.MathUtils.lerp(
        matRef.current.uniforms.uActive.value,
        isActive ? 1 : 0,
        dt * 6
      );
    }

    if (meshRef.current) {
      // Uniform cohesive vertical spacing keeping all 5 layers aligned as one engineered structure
      const gap = 0.34 + spread * 0.16;
      const centeredIdx = 2 - index;
      const activeLift = isActive ? 0.055 : 0;
      const floatBob = Math.sin(state.clock.elapsedTime * 0.85 + index * 0.55) * 0.014;
      const targetY = centeredIdx * gap + activeLift + floatBob;
      const targetScale = isActive ? 1.018 : 1.0;

      meshRef.current.position.y = THREE.MathUtils.lerp(
        meshRef.current.position.y,
        targetY,
        dt * 6
      );
      meshRef.current.scale.x = THREE.MathUtils.lerp(
        meshRef.current.scale.x,
        targetScale,
        dt * 6
      );
      meshRef.current.scale.z = THREE.MathUtils.lerp(
        meshRef.current.scale.z,
        targetScale,
        dt * 6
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
  const { camera, size } = useThree();
  const groupRef = useRef<THREE.Group | null>(null);

  // Aspect-aware isometric camera distance: guarantees ZERO corner clipping on EVERY viewport width (320px..1920px)!
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    const aspect = Math.max(size.width / Math.max(size.height, 1), 0.45);
    const halfFovTan = Math.tan(THREE.MathUtils.degToRad(34 / 2));
    // Half diagonal of 2.48 square slab is 1.754; pad cleanly to 2.24 so all 4 corners have generous breathing space
    const widthFitDist = 2.24 / (halfFovTan * aspect);
    const heightFitDist = 7.45;
    const dist = Math.max(heightFitDist, widthFitDist);

    const targetCamY = dist * 0.46;
    const targetCamZ = dist * 0.89;
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, dt * 6);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, dt * 6);
    camera.lookAt(0, 0, 0);

    if (!groupRef.current) return;
    const targetRotY = -Math.PI / 4 + state.pointer.x * 0.14;
    const targetRotX = 0.08 - state.pointer.y * 0.08;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      dt * 3.8
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      dt * 3.8
    );
  });

  return (
    <group ref={groupRef} rotation={[0.08, -Math.PI / 4, 0]}>
      {CRAFT_LAYERS.map((layer, idx) => (
        <ExplodedLayerMesh
          key={layer.id}
          index={idx}
          isActive={activeIndex === idx}
          spread={spread}
          onSelect={() => onSelectLayer(idx)}
        />
      ))}

      {/* Soft grounded studio shadow plane beneath the 5-layer stack */}
      <mesh position={[0, -1.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.8, 3.8]} />
        <shaderMaterial
          vertexShader={shadowPlaneVertex}
          fragmentShader={shadowPlaneFragment}
          transparent
          depthWrite={false}
        />
      </mesh>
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
      <div className="relative h-60 w-60 sm:h-68 sm:w-68">
        {CRAFT_LAYERS.map((layer, idx) => {
          const active = idx === activeIndex;
          const offset = (idx - 2) * 30;
          return (
            <button
              key={layer.id}
              type="button"
              onClick={() => onSelectLayer(idx)}
              aria-label={`Inspect layer ${layer.index}: ${layer.title}`}
              style={{
                transform: `translate(-50%, calc(-50% + ${offset}px)) rotateX(58deg) rotateZ(-45deg) scale(${
                  active ? 1.03 : 1
                })`,
                zIndex: 10 - idx,
              }}
              className={`absolute left-1/2 top-1/2 h-36 w-36 border transition-all duration-500 sm:h-44 sm:w-44 ${
                active
                  ? "border-[#8fb2e8] bg-[#141c2f]/90 shadow-[0_0_24px_rgba(120,160,235,0.28)]"
                  : "border-white/22 bg-[#0b0d14]/75 hover:border-white/45"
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
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={[1, 2]}
        camera={{ position: [0, 3.6, 7.0], fov: 34 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      >
        <ExplodedStackRig
          activeIndex={activeIndex}
          spread={spread}
          onSelectLayer={onSelectLayer}
        />
      </Canvas>
    </div>
  );
}
