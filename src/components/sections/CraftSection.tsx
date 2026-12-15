"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CRAFT_LAYERS } from "@/data/zyfrost";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ScrambleText } from "@/components/core/ScrambleText";
import { CraftWireframeIcon } from "@/components/core/WireframeIcons";

gsap.registerPlugin(ScrollTrigger);

const ExplodedStackCanvas = dynamic(
  () =>
    import("@/components/three/ExplodedStackCanvas").then(
      (m) => m.ExplodedStackCanvas
    ),
  { ssr: false }
);

export function CraftSection() {
  const trackRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [spread, setSpread] = useState(0.55);
  const manualOverrideRef = useRef(false);

  useEffect(() => {
    if (reducedMotion) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      if (!trackRef.current) return;
      ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          setSpread(0.32 + Math.sin(Math.min(p * 1.4, 1) * (Math.PI / 2)) * 0.68);
          if (!manualOverrideRef.current) {
            const idx = Math.min(
              CRAFT_LAYERS.length - 1,
              Math.floor(p * CRAFT_LAYERS.length)
            );
            setActiveIndex(idx);
          }
        },
      });
    });

    return () => mm.revert();
  }, [reducedMotion]);

  const handleSelectLayer = (idx: number) => {
    setActiveIndex(idx);
    manualOverrideRef.current = true;
    window.setTimeout(() => {
      manualOverrideRef.current = false;
    }, 1400);
  };

  const activeLayer = CRAFT_LAYERS[activeIndex];
  // Vertical percentage aligning floating callout box + SVG leader line cleanly with each 3D slab
  const calloutTopPercent = 18 + activeIndex * 14.5;

  return (
    <section
      id="craft"
      ref={trackRef}
      className="relative z-10 border-t border-white/10 lg:min-h-[320vh]"
    >
      {/* Desktop Sticky Interactive 3D Stage / Mobile Natural Flow */}
      <div className="px-4 py-20 sm:px-6 lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:flex-col lg:justify-center lg:px-8 lg:py-20">
        <div className="relative mx-auto w-full max-w-[1840px] lg:grid lg:h-full lg:max-h-[780px] lg:grid-cols-12 lg:items-center lg:gap-6">
          {/* Left Column: 3-Line Onest Headline + Bottom Editorial Statement */}
          <div className="flex flex-col justify-between lg:col-span-4 lg:h-full lg:py-8">
            <h2
              aria-label="CRAFT ENGINEERED TO ENDURE"
              className="font-display text-[clamp(2.35rem,4.3vw,4.15rem)] font-medium uppercase text-white"
            >
              <ScrambleText text="CRAFT" duration={520} />
              <br />
              <ScrambleText text="ENGINEERED" duration={600} delay={90} />
              <br />
              <ScrambleText text="TO ENDURE" duration={660} delay={170} />
            </h2>

            <div className="mt-6 space-y-5 lg:mt-0">
              <p className="font-tech max-w-[330px] text-[11px] leading-[1.6] tracking-[0.11em] text-white/58 sm:text-[12px]">
                EVERY DETAIL HAS A PURPOSE.
                <br />
                FROM THE FACETED SURFACE
                <br />
                TO THE STRUCTURAL CORE.
                <br />
                BUILT TO COMMAND LIGHT
                <br />
                WITHOUT COMPROMISING FORM.
              </p>

              {/* Direct Layer Selector Strip (Interactive Shortcut alongside Scroll) */}
              <div
                className="flex items-center gap-1.5"
                role="tablist"
                aria-label="Inspect architecture layers"
              >
                {CRAFT_LAYERS.map((layer, idx) => {
                  const isCurrent = idx === activeIndex;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      onClick={() => handleSelectLayer(idx)}
                      className={`font-tech h-8 w-10 border text-[11px] tracking-[0.12em] transition-all duration-200 ${
                        isCurrent
                          ? "border-white bg-white text-[#050505]"
                          : "border-white/16 bg-[#050505]/70 text-white/55 hover:border-white/50 hover:text-white"
                      }`}
                    >
                      {layer.index}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Center Stage: Real-Time Three.js + GLSL Exploded Isometric Stack */}
          <div className="relative my-8 h-[340px] w-full sm:h-[420px] lg:col-span-4 lg:my-0 lg:h-[620px]">
            {/* Ambient Glacial Backlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[14%] rounded-full bg-[radial-gradient(circle,rgba(128,158,245,0.22)_0%,rgba(84,96,195,0.06)_52%,transparent_75%)] blur-2xl"
            />
            <ExplodedStackCanvas
              activeIndex={activeIndex}
              spread={spread}
              onSelectLayer={handleSelectLayer}
            />
          </div>

          {/* Right Column (Desktop): Animated Leader Line + Floating Scramble Callout Card */}
          <div className="relative hidden lg:col-span-4 lg:block lg:h-[620px]">
            <div
              className="absolute inset-x-0 transition-[top] duration-500 ease-out"
              style={{ top: `${calloutTopPercent}%` }}
            >
              <div className="relative flex items-center">
                {/* Precision Leader Hairline + Glowing Endpoint Dot (Exact Artefakt Signature) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none -ml-14 mr-0 flex items-center"
                >
                  <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                    <span className="absolute h-4 w-4 animate-ping rounded-full bg-[#b7d5ff]/30" />
                    <span className="h-2 w-2 rounded-full bg-white shadow-[0_0_12px_#b7d5ff]" />
                  </span>
                  <span className="h-px w-16 bg-gradient-to-r from-white/85 to-white/30" />
                </div>

                {/* Hairline Callout Box */}
                <div className="grid flex-1 grid-cols-[72px_1fr] border border-white/24 bg-[#06070a]/88 backdrop-blur-md shadow-[0_16px_48px_rgba(0,0,0,0.65)]">
                  <div className="relative flex items-center justify-center border-r border-white/14 p-4">
                    <span className="font-tech absolute left-2 top-1.5 text-[10px] tracking-[0.12em] text-[#b7d5ff]">
                      {activeLayer.index}
                    </span>
                    <CraftWireframeIcon
                      name={activeLayer.icon}
                      className="h-7 w-7 text-white"
                    />
                  </div>
                  <div className="px-4 py-4">
                    <h3
                      aria-label={activeLayer.title}
                      className="font-tech text-[12px] tracking-[0.12em] text-white"
                    >
                      <ScrambleText
                        text={activeLayer.title}
                        triggerOnView={false}
                        triggerKey={activeLayer.id}
                        duration={420}
                      />
                    </h3>
                    <p className="font-tech mt-2 text-[11px] leading-[1.55] tracking-[0.09em] text-white/62">
                      <ScrambleText
                        text={activeLayer.description}
                        triggerOnView={false}
                        triggerKey={activeLayer.id}
                        duration={560}
                      />
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Subtle Vertical Progress Track on Far Right */}
            <div
              aria-hidden="true"
              className="absolute right-0 top-1/2 flex -translate-y-1/2 flex-col items-center gap-2"
            >
              {CRAFT_LAYERS.map((layer, idx) => (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => handleSelectLayer(idx)}
                  aria-label={`Jump to layer ${layer.index}`}
                  className={`w-[3px] transition-all duration-300 ${
                    idx === activeIndex
                      ? "h-7 bg-[#b7d5ff]"
                      : "h-2.5 bg-white/20 hover:bg-white/50"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Mobile / Tablet Stacked Numbered Cards (Exact Artefakt Mobile Video Pattern) */}
          <div className="mt-4 lg:hidden">
            <ol className="divide-y divide-white/14 border border-white/14 bg-[#050505]/75">
              {CRAFT_LAYERS.map((layer, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <li key={layer.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectLayer(idx)}
                      className={`grid w-full grid-cols-[72px_1fr] text-left transition-colors ${
                        isCurrent ? "bg-white/[0.055]" : ""
                      }`}
                    >
                      <div className="relative flex items-center justify-center border-r border-white/14 p-4">
                        <span
                          className={`font-tech absolute left-2 top-1.5 text-[10px] ${
                            isCurrent ? "text-[#b7d5ff]" : "text-white/40"
                          }`}
                        >
                          {layer.index}
                        </span>
                        <CraftWireframeIcon
                          name={layer.icon}
                          className={`h-6 w-6 ${
                            isCurrent ? "text-[#b7d5ff]" : "text-white/75"
                          }`}
                        />
                      </div>
                      <div className="px-4 py-4">
                        <h3
                          aria-label={layer.title}
                          className="font-tech text-[12px] tracking-[0.12em] text-white"
                        >
                          <ScrambleText text={layer.title} duration={460} />
                        </h3>
                        <p className="font-tech mt-1.5 text-[11px] leading-[1.55] tracking-[0.09em] text-white/58">
                          {layer.description}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
