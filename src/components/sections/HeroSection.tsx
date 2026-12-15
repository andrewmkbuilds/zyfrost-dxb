"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BRAND } from "@/data/zyfrost";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSmoothScroll } from "@/components/core/SmoothScrollProvider";
import { ScrambleText } from "@/components/core/ScrambleText";
import {
  CaretDownIcon,
  CornerBracket,
  CrosshairIcon,
  GlobeIcon,
} from "@/components/core/WireframeIcons";

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const watermarkRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const [ctaHovered, setCtaHovered] = useState(0);

  // Subtle parallax on the atmospheric graffiti backdrop as Hero scrolls cleanly into Details Matter
  useEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      if (watermarkRef.current && sectionRef.current) {
        gsap.to(watermarkRef.current, {
          yPercent: -10,
          scale: 1.04,
          opacity: 0.02,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip px-5 pb-5 pt-[74px] sm:px-7 lg:px-9 lg:pb-7 lg:pt-[80px]"
    >
      {/* Controlled Atmospheric Graffiti Watermark Layer (z-0 sits BEHIND the shared sticky z-10 3D canvas!) */}
      <div
        ref={watermarkRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[10%] bottom-[26%] z-0 flex items-center justify-center overflow-hidden"
      >
        <div
          className="flex w-full max-w-[1260px] items-center justify-center px-6 opacity-[0.068]"
          style={{
            WebkitMaskImage:
              "radial-gradient(ellipse 72% 68% at 50% 46%, rgba(0,0,0,1) 38%, rgba(0,0,0,0) 92%)",
            maskImage:
              "radial-gradient(ellipse 72% 68% at 50% 46%, rgba(0,0,0,1) 38%, rgba(0,0,0,0) 92%)",
          }}
        >
          <img
            src="/media/zyfrost-wordmark-hero.png"
            alt=""
            className="w-full select-none object-contain blur-[0.35px]"
          />
        </div>
      </div>

      {/* Soft Studio Center Key-Light Vignette (z-0 behind 3D canvas) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[43%] z-0 h-[340px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(162,192,240,0.09)_0%,rgba(68,94,160,0.03)_48%,transparent_74%)] blur-3xl sm:h-[440px] sm:w-[560px]"
      />

      {/* 1. Top Symmetrical Corner-Bracket Metadata Row (z-20 above 3D canvas) */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1680px] items-start justify-between gap-4 pt-1">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative max-w-[46%] py-2.5 pl-3 pr-2 sm:max-w-[230px]"
        >
          <CornerBracket position="tl" className="absolute left-0 top-0 h-[10px] w-[10px]" />
          <CornerBracket position="bl" className="absolute bottom-0 left-0 h-[10px] w-[10px]" />
          <p className="font-tech text-[9.5px] leading-[1.5] tracking-[0.12em] text-white/68 sm:text-[11px]">
            <ScrambleText text={BRAND.tagline} duration={480} delay={90} />
            <br />
            <ScrambleText text={`${BRAND.division}.`} duration={520} delay={170} />
            <br />
            <ScrambleText text="BUILT TO ENDURE." duration={560} delay={250} />
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="relative max-w-[46%] py-2.5 pl-2 pr-3 text-right sm:max-w-[230px]"
        >
          <CornerBracket position="tr" className="absolute right-0 top-0 h-[10px] w-[10px]" />
          <CornerBracket position="br" className="absolute bottom-0 right-0 h-[10px] w-[10px]" />
          <p className="font-tech text-[9.5px] leading-[1.5] tracking-[0.12em] text-white/68 sm:text-[11px]">
            <ScrambleText text={`${BRAND.location}.`} duration={480} delay={130} />
            <br />
            <ScrambleText text="ZYFROST.DXB." duration={520} delay={210} />
            <br />
            <ScrambleText text="SIGNATURE ARCHIVE." duration={560} delay={290} />
          </p>
        </motion.div>
      </div>

      {/* Flexible Vertical Pocket Framing the Shared Centered 3D Silver Necklace */}
      <div
        aria-hidden="true"
        className="flex-1"
        style={{ minHeight: "clamp(300px, 46svh, 500px)" }}
      />

      {/* 2. Grounded Tagline, Primary CTA & Symmetrical Artefakt Bottom Spec Strip (z-20) */}
      <div className="relative z-20 mx-auto w-full max-w-[1680px] space-y-5 pt-1 sm:space-y-6">
        <div className="flex flex-col items-center text-center">
          <h1 className="sr-only">
            ZYFROST — Frozen Division Digital Fashion Campaign
          </h1>
          <p className="font-tech text-[11px] leading-[1.55] tracking-[0.13em] text-white/90 sm:text-[12.5px]">
            <ScrambleText
              text="FROZEN IN CHROME. SCULPTED IN LIGHT."
              triggerKey={ctaHovered}
              duration={440}
              delay={120}
            />
            <br />
            <span className="text-white/55">
              <ScrambleText
                text="ORBITAL SILHOUETTE. SIGNATURE EDITION."
                triggerKey={ctaHovered}
                duration={480}
                delay={190}
              />
            </span>
          </p>

          <div className="mt-4 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => scrollTo("#collections", -52)}
              onMouseEnter={() => setCtaHovered((c) => c + 1)}
              data-cursor-label="EXPLORE"
              className="zy-btn zy-btn-invert min-w-[204px] py-3"
            >
              <ScrambleText
                text="EXPLORE ARCHIVE"
                triggerOnView={false}
                triggerOnHover
                duration={280}
              />
              <CaretDownIcon className="h-2 w-2.5" />
            </button>

            <button
              type="button"
              aria-label="Scroll to transition necklace into Details Matter"
              onClick={() => scrollTo("#details", 0)}
              className="group flex flex-col items-center gap-1 text-white/38 transition-colors hover:text-white/75"
            >
              <span className="relative block h-5 w-px overflow-hidden bg-white/14">
                <motion.span
                  aria-hidden="true"
                  animate={reducedMotion ? undefined : { y: ["-100%", "220%"] }}
                  transition={{ duration: 2.0, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-x-0 top-0 h-2.5 bg-gradient-to-b from-transparent via-[#b7d5ff] to-white"
                />
              </span>
            </button>
          </div>
        </div>

        {/* Symmetrical Left & Right Spec Strip Flush to Outer Grid Edges */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:flex lg:items-stretch lg:justify-between">
          <div className="grid grid-cols-[92px_1fr] border border-white/14 bg-[#050505]/80 backdrop-blur-sm sm:grid-cols-[104px_1fr] lg:w-[356px]">
            <div className="flex flex-col items-center justify-center gap-1.5 border-r border-white/14 px-3 py-2.5 text-white/82">
              <GlobeIcon className="h-4 w-6 text-white/82" />
              <span className="font-tech text-[9.5px] tracking-[0.14em] text-white/75">
                {BRAND.established}
              </span>
            </div>
            <div className="flex items-center px-4 py-2.5">
              <p className="font-tech text-[9.5px] leading-[1.5] tracking-[0.12em] text-white/66 sm:text-[10.5px]">
                {BRAND.tagline}
                <br />
                {BRAND.division}.
                <br />
                ZYFROST.DXB.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-[60px_1fr] border border-white/14 bg-[#050505]/80 backdrop-blur-sm lg:w-[330px]">
            <div className="flex items-center justify-center border-r border-white/14 p-2.5 text-white/82">
              <CrosshairIcon className="h-4 w-4 text-white/82" />
            </div>
            <div className="flex items-center px-4 py-2.5">
              <p className="font-tech text-[9.5px] leading-[1.5] tracking-[0.12em] text-white/66 sm:text-[10.5px]">
                DIGITAL FASHION CAMPAIGN.
                <br />
                {BRAND.location} // VISUAL ARCHIVE.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
