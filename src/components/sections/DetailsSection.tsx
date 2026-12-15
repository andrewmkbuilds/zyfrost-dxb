"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ARCHIVE_PIECES, DETAIL_FEATURES } from "@/data/zyfrost";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSelection } from "@/hooks/useSelectionStore";
import { ScrambleText } from "@/components/core/ScrambleText";
import {
  ArrowRightIcon,
  DetailWireframeIcon,
} from "@/components/core/WireframeIcons";

gsap.registerPlugin(ScrollTrigger);

export function DetailsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const visualRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const { inspectPiece } = useSelection();
  const [activeFeatureIdx, setActiveFeatureIdx] = useState<number | null>(null);

  const activeFeature =
    activeFeatureIdx !== null ? DETAIL_FEATURES[activeFeatureIdx] : null;

  useEffect(() => {
    if (reducedMotion) return;
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      if (!visualRef.current || !sectionRef.current) return;
      gsap.fromTo(
        visualRef.current,
        { scale: 0.94, yPercent: -6 },
        {
          scale: 1.13,
          yPercent: 7,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.75,
          },
        }
      );
    });

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section
      id="details"
      ref={sectionRef}
      className="relative z-10 border-t border-white/10 px-4 py-20 sm:px-6 lg:min-h-[108vh] lg:px-8 lg:py-28"
    >
      <div className="relative mx-auto max-w-[1840px]">
        {/* Desktop Editorial Grid: Left Sticky Copy, Overlapping Macro Centerpiece, Right 5 Spec Rows */}
        <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-8">
          {/* Center-Left Macro Focal Pendant Backdrop (Sticky on Desktop, Inline on Mobile) */}
          <div className="order-2 mix-blend-screen lg:pointer-events-none lg:absolute lg:inset-y-0 lg:left-[26%] lg:right-[34%] lg:z-0 lg:order-none">
            <div className="lg:sticky lg:top-20 lg:flex lg:h-[calc(100vh-8rem)] lg:items-center lg:justify-center">
              <div
                ref={visualRef}
                className="relative mx-auto aspect-square w-full max-w-[440px] sm:max-w-[520px] lg:max-w-[640px] will-change-transform"
              >
                {/* Cool Specular Aura behind Macro Studio Pendant */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[12%] rounded-full bg-[radial-gradient(circle,rgba(148,188,255,0.16)_0%,rgba(64,102,200,0.05)_50%,transparent_74%)] blur-2xl transition-opacity duration-500"
                />

                {/* Original High-Res Studio Pendant Photograph (Blended into Lattice) */}
                <div className="zy-media-mask relative h-full w-full overflow-hidden">
                  <img
                    src="/media/zyfrost-pendant.webp"
                    alt="Macro studio photograph of the ZYFROST diamond-encrusted chrome orbital pendant"
                    loading="lazy"
                    className="h-full w-full object-contain transition-transform duration-700 ease-out"
                    style={{
                      transform: activeFeature ? "scale(1.06)" : "scale(1)",
                    }}
                  />

                  {/* Dynamic Focal Reticle when hovering right-hand detail cards */}
                  {activeFeature && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute z-20 hidden -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ease-out lg:block"
                      style={{
                        left: `${activeFeature.focusPoint.x}%`,
                        top: `${activeFeature.focusPoint.y}%`,
                      }}
                    >
                      <div className="relative flex h-24 w-24 items-center justify-center">
                        <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(183,213,255,0.28),transparent_70%)]" />
                        <span className="h-7 w-7 border border-[#b7d5ff]/75" />
                        <span className="absolute h-1.5 w-1.5 bg-white shadow-[0_0_12px_#b7d5ff]" />
                        <span className="font-tech absolute -right-12 top-1/2 -translate-y-1/2 bg-[#050505]/90 px-1.5 py-0.5 text-[9px] tracking-[0.14em] text-[#b7d5ff]">
                          {activeFeature.index}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Left Column: Giant Onest Display Headline + Editorial Copy + CTA */}
          <div className="relative z-10 order-1 flex flex-col justify-between lg:sticky lg:top-28 lg:col-span-4 lg:min-h-[calc(100vh-11rem)]">
            <div className="lg:max-w-[360px] lg:bg-gradient-to-r lg:from-[#050505]/95 lg:via-[#050505]/82 lg:to-transparent lg:py-3 lg:pr-6">
              <h2
                aria-label="DETAILS MATTER."
                className="font-display text-[clamp(2.5rem,4.6vw,4.4rem)] font-medium uppercase text-white"
              >
                <ScrambleText text="DETAILS" duration={560} />
                <br />
                <ScrambleText text="MATTER." duration={640} delay={110} />
              </h2>
              <p className="font-tech mt-6 max-w-[330px] text-[11px] leading-[1.6] tracking-[0.11em] text-white/75 sm:text-[12px]">
                <ScrambleText
                  text="A SIGNATURE SILHOUETTE CRAFTED FOR PRESENCE, LIGHT REFRACTION AND EVERYTHING THAT DEFINES THE DIVISION."
                  duration={760}
                  delay={180}
                />
              </p>
            </div>

            <div className="mt-8 hidden lg:block">
              <button
                type="button"
                onClick={() => inspectPiece(ARCHIVE_PIECES[0], 0)}
                data-cursor-label="INSPECT"
                className="zy-btn zy-btn-invert min-w-[235px]"
              >
                <ScrambleText
                  text="EXPLORE THE PIECE"
                  triggerOnView={false}
                  triggerOnHover
                  duration={320}
                />
                <ArrowRightIcon className="h-2.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Spacer Column on Desktop so Centerpiece Breathes */}
          <div className="hidden lg:col-span-3 lg:block" aria-hidden="true" />

          {/* Right Column: 5 Stacked Architectural Spec Cards (01 - 05) */}
          <div className="relative z-10 order-3 lg:col-span-5">
            <ol className="divide-y divide-white/14 border border-white/14 bg-[#050505]/72 backdrop-blur-[6px]">
              {DETAIL_FEATURES.map((item, idx) => {
                const isActive = activeFeatureIdx === idx;
                return (
                  <li
                    key={item.id}
                    onMouseEnter={() => setActiveFeatureIdx(idx)}
                    onMouseLeave={() => setActiveFeatureIdx(null)}
                    onFocus={() => setActiveFeatureIdx(idx)}
                    onBlur={() => setActiveFeatureIdx(null)}
                    tabIndex={0}
                    className={`group grid grid-cols-[76px_1fr] transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-white sm:grid-cols-[92px_1fr] ${
                      isActive ? "bg-white/[0.045]" : "hover:bg-white/[0.03]"
                    }`}
                  >
                    {/* Left Icon Cell with Top-Left Micro Index */}
                    <div className="relative flex items-center justify-center border-r border-white/14 p-4 sm:p-5">
                      <span
                        className={`font-tech absolute left-2 top-2 text-[10px] tracking-[0.12em] transition-colors ${
                          isActive ? "text-[#b7d5ff]" : "text-white/38"
                        }`}
                      >
                        {item.index}
                      </span>
                      <DetailWireframeIcon
                        name={item.icon}
                        className={`h-7 w-7 transition-all duration-300 ${
                          isActive
                            ? "scale-105 text-[#b7d5ff]"
                            : "text-white/80 group-hover:text-white"
                        }`}
                      />
                    </div>

                    {/* Right Copy Cell */}
                    <div className="px-4 py-4 sm:px-5 sm:py-5">
                      <h3
                        aria-label={item.title}
                        className="font-tech text-[12px] tracking-[0.12em] text-white sm:text-[13px]"
                      >
                        <ScrambleText
                          text={item.title}
                          triggerOnHover
                          duration={460}
                          delay={idx * 65}
                        />
                      </h3>
                      <p className="font-tech mt-2 text-[11px] leading-[1.55] tracking-[0.09em] text-white/56 sm:text-[11.5px]">
                        {item.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            {/* Mobile/Tablet CTA beneath Feature Cards (Exact Artefakt Mobile Order) */}
            <div className="mt-6 lg:hidden">
              <button
                type="button"
                onClick={() => inspectPiece(ARCHIVE_PIECES[0], 0)}
                className="zy-btn zy-btn-invert w-full justify-between py-3.5"
              >
                <span>EXPLORE THE PIECE</span>
                <ArrowRightIcon className="h-2.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
