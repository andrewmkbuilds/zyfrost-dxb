"use client";

import React, { useState } from "react";
import { ARCHIVE_PIECES, DETAIL_FEATURES } from "@/data/zyfrost";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSelection } from "@/hooks/useSelectionStore";
import { ScrambleText } from "@/components/core/ScrambleText";
import {
  ArrowRightIcon,
  DetailWireframeIcon,
} from "@/components/core/WireframeIcons";

interface DetailsSectionProps {
  activeFeatureRef?: React.MutableRefObject<number | null>;
}

export function DetailsSection({ activeFeatureRef }: DetailsSectionProps) {
  const reducedMotion = useReducedMotion();
  const { inspectPiece } = useSelection();
  const [activeFeatureIdx, setActiveFeatureIdx] = useState<number | null>(null);

  const handleFeatureHover = (idx: number | null) => {
    setActiveFeatureIdx(idx);
    if (activeFeatureRef) {
      activeFeatureRef.current = idx;
    }
  };

  return (
    <section
      id="details"
      className="relative border-t border-white/10 px-5 py-16 sm:px-7 sm:py-20 lg:min-h-[104svh] lg:px-9 lg:py-24"
    >
      <div className="relative mx-auto max-w-[1680px]">
        {/* Desktop Editorial Grid:
            - Left Column (col 1-7): DETAILS MATTER. top-left, open left space for arriving live 3D silver necklace, EXPLORE THE PIECE CTA bottom-left!
            - Right Column (col 8-12): 5 crisp numbered spec cards (01 - 05) */}
        <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-8">
          {/* Mobile / Reduced-Motion Fallback Visual (On desktop with WebGL, the live 3D necklace travels seamlessly here — ZERO duplicate image!) */}
          <div className="order-2 mix-blend-screen lg:hidden">
            <div className="relative mx-auto aspect-square w-full max-w-[400px] sm:max-w-[460px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[12%] rounded-full bg-[radial-gradient(circle,rgba(148,188,255,0.14)_0%,transparent_72%)] blur-2xl"
              />
              <div className="zy-media-mask relative h-full w-full overflow-hidden">
                <img
                  src="/media/zyfrost-pendant.webp"
                  alt="Macro studio photograph of the ZYFROST diamond-encrusted chrome orbital pendant"
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
          </div>

          {/* Left Column (z-20): Flush-Left Headline & Copy at Top, Dedicated Open Left Space for Live 3D Necklace, CTA at Bottom */}
          <div className="relative z-20 order-1 flex flex-col justify-between lg:order-1 lg:col-span-7 lg:min-h-[calc(100svh-10rem)]">
            <div className="max-w-[380px]">
              <h2
                aria-label="DETAILS MATTER."
                className="font-display text-[clamp(2.5rem,4.4vw,4.25rem)] font-medium uppercase text-white"
              >
                <ScrambleText text="DETAILS" duration={560} />
                <br />
                <ScrambleText text="MATTER." duration={640} delay={110} />
              </h2>
              <p className="font-tech mt-5 max-w-[340px] text-[11px] leading-[1.6] tracking-[0.11em] text-white/68 sm:text-[12px]">
                <ScrambleText
                  text="A SIGNATURE SILHOUETTE CRAFTED FOR PRESENCE, LIGHT REFRACTION AND EVERYTHING THAT DEFINES THE DIVISION."
                  duration={760}
                  delay={180}
                />
              </p>
            </div>

            {/* Reduced-motion desktop fallback only (normal WebGL uses the live traveling 3D necklace cleanly in this left space!) */}
            {reducedMotion && (
              <div className="my-6 hidden mix-blend-screen lg:block">
                <img
                  src="/media/zyfrost-pendant.webp"
                  alt="ZYFROST silver chain and orbital pendant"
                  className="h-[340px] w-auto object-contain"
                />
              </div>
            )}

            <div className="mt-8 hidden lg:block">
              <button
                type="button"
                aria-label="EXPLORE THE PIECE"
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

          {/* Right Column (z-20): 5 Stacked Architectural Spec Cards (01 - 05) */}
          <div className="relative z-20 order-3 lg:order-2 lg:col-span-5">
            <ol className="divide-y divide-white/14 border border-white/14 bg-[#050505]/78 backdrop-blur-[6px]">
              {DETAIL_FEATURES.map((item, idx) => {
                const isActive = activeFeatureIdx === idx;
                return (
                  <li
                    key={item.id}
                    onMouseEnter={() => handleFeatureHover(idx)}
                    onMouseLeave={() => handleFeatureHover(null)}
                    onFocus={() => handleFeatureHover(idx)}
                    onBlur={() => handleFeatureHover(null)}
                    tabIndex={0}
                    className={`group grid grid-cols-[76px_1fr] transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-white sm:grid-cols-[92px_1fr] ${
                      isActive ? "bg-white/[0.045]" : "hover:bg-white/[0.03]"
                    }`}
                  >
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

            {/* Mobile/Tablet CTA beneath Feature Cards */}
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
