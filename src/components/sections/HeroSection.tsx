"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import { BRAND } from "@/data/zyfrost";
import { useIsTouchDevice, useReducedMotion } from "@/hooks/useReducedMotion";
import { useSmoothScroll } from "@/components/core/SmoothScrollProvider";
import { ScrambleText } from "@/components/core/ScrambleText";
import {
  CaretDownIcon,
  CornerBracket,
  CrosshairIcon,
  GlobeIcon,
} from "@/components/core/WireframeIcons";

gsap.registerPlugin(ScrollTrigger);

const HeroAtmosphere = dynamic(
  () => import("@/components/three/HeroAtmosphere").then((m) => m.HeroAtmosphere),
  { ssr: false }
);

export function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const watermarkRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  const reducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();
  const { scrollTo } = useSmoothScroll();

  const [muted, setMuted] = useState(true);
  const [ctaHovered, setCtaHovered] = useState(0);
  const [videoReady, setVideoReady] = useState(false);

  // Subtle inertial 3D tilt following cursor (mirroring Artefakt's responsive hero object)
  useEffect(() => {
    if (reducedMotion || isTouch) return;

    let rx = 0;
    let ry = 0;
    let tx = 0;
    let ty = 0;
    let rafId: number | null = null;

    const tick = () => {
      rx += (ty * -7.5 - rx) * 0.08;
      ry += (tx * 9.5 - ry) * 0.08;

      if (tiltRef.current) {
        tiltRef.current.style.transform = `perspective(1100px) rotateX(${rx.toFixed(
          3
        )}deg) rotateY(${ry.toFixed(3)}deg) translate3d(${(tx * 12).toFixed(2)}px, ${(
          ty * 8
        ).toFixed(2)}px, 0)`;
      }

      if (Math.abs(ty * -7.5 - rx) > 0.02 || Math.abs(tx * 9.5 - ry) > 0.02) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      tx = nx;
      ty = ny;
      pointerRef.current = { x: nx, y: -ny };
      if (rafId === null) rafId = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      pointerRef.current = { x: 0, y: 0 };
      if (rafId === null) rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, isTouch]);

  // GSAP ScrollTrigger parallax & descent continuity into Details section
  useEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      if (stageRef.current && sectionRef.current) {
        gsap.to(stageRef.current, {
          yPercent: 18,
          scale: 1.07,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.7,
          },
        });
      }
      if (watermarkRef.current && sectionRef.current) {
        gsap.to(watermarkRef.current, {
          yPercent: -12,
          scale: 1.06,
          opacity: 0.06,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.8,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Ensure smooth autoplay on mount
  useEffect(() => {
    const v = videoRef.current;
    if (!v || reducedMotion) return;
    v.muted = true;
    const playPromise = v.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Autoplay fallback handled gracefully by poster image
      });
    }
  }, [reducedMotion]);

  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    const nextMuted = !muted;
    v.muted = nextMuted;
    if (!nextMuted) {
      v.play().catch(() => {});
    }
    setMuted(nextMuted);
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative z-10 flex min-h-[100svh] flex-col justify-between overflow-x-clip px-4 pb-6 pt-20 sm:px-6 lg:px-8 lg:pb-8 lg:pt-24"
    >
      {/* Lightweight Three.js Custom GLSL Diamond-Glint Particle Field */}
      <HeroAtmosphere pointerRef={pointerRef} />

      {/* Top Peripheral Bracketed Editorial Micro-Copy */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1840px] items-start justify-between gap-4 pt-2 lg:pt-4">
        {/* Left Bracket Block */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative max-w-[47%] py-2.5 pl-2.5 pr-1.5 sm:max-w-[220px] sm:py-3 sm:pl-3 sm:pr-2"
        >
          <CornerBracket position="tl" className="absolute left-0 top-0 h-[11px] w-[11px]" />
          <CornerBracket position="bl" className="absolute bottom-0 left-0 h-[11px] w-[11px]" />
          <p className="font-tech text-[9.5px] leading-[1.45] tracking-[0.1em] text-white/85 sm:text-[11px] sm:tracking-[0.12em]">
            <ScrambleText text={`${BRAND.tagline}`} duration={520} delay={120} />
            <br />
            <ScrambleText text={`${BRAND.division}.`} duration={560} delay={220} />
            <br />
            <ScrambleText text="BUILT TO ENDURE." duration={620} delay={320} />
          </p>
        </motion.div>

        {/* Right Bracket Block */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="relative max-w-[47%] py-2.5 pl-1.5 pr-2.5 text-right sm:max-w-[220px] sm:py-3 sm:pl-2 sm:pr-3"
        >
          <CornerBracket position="tr" className="absolute right-0 top-0 h-[11px] w-[11px]" />
          <CornerBracket position="br" className="absolute bottom-0 right-0 h-[11px] w-[11px]" />
          <p className="font-tech text-[9.5px] leading-[1.45] tracking-[0.1em] text-white/85 sm:text-[11px] sm:tracking-[0.12em]">
            <ScrambleText text={`${BRAND.location}.`} duration={520} delay={160} />
            <br />
            <ScrambleText text="ZYFROST.DXB." duration={560} delay={260} />
            <br />
            <ScrambleText text="SIGNATURE ARCHIVE." duration={620} delay={360} />
          </p>
        </motion.div>
      </div>

      {/* Centerpiece Visual Stage: Oversized Distressed Wordmark + Floating Upright 360° ZYFROST Video */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center py-4 lg:py-0">
        {/* Giant Background Distressed ZYFROST Watermark (Artefakt Tribal Backdrop Counterpart) */}
        <div
          ref={watermarkRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-0 flex -translate-y-1/2 items-center justify-center"
        >
          <motion.img
            src="/media/zyfrost-wordmark-hero.png"
            alt=""
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 0.16, scale: 1 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="w-[96vw] max-w-[1220px] select-none object-contain opacity-[0.16] contrast-125"
          />
        </div>

        {/* Cool Glacial Rim Backlight Behind the Pendant */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-[1] h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(148,188,255,0.16)_0%,rgba(66,105,205,0.06)_45%,transparent_72%)] blur-2xl sm:h-[420px] sm:w-[560px]"
        />

        {/* Floating Interactive Video Stage (outer mix-blend-screen so pure black melts seamlessly into lattice & watermark) */}
        <div ref={stageRef} className="relative z-10 w-full max-w-[820px] px-1 sm:px-4 mix-blend-screen">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            ref={tiltRef}
            className="will-change-transform"
          >
            <div className="zy-media-mask relative mx-auto aspect-[16/10] w-full overflow-hidden sm:aspect-[16/9]">
              {/* High-resolution crisp studio fallback visible immediately (fast LCP + reduced-motion fallback) */}
              <img
                src="/media/zyfrost-pendant.webp"
                alt="ZYFROST diamond-encrusted chrome orbital pendant"
                fetchPriority="high"
                className={`pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ${
                  !reducedMotion && videoReady ? "opacity-0" : "opacity-100"
                }`}
              />

              {/* Original untouched ZYFROST 720x1280 video transformed losslessly +90deg to upright 16:9 */}
              {!reducedMotion && (
                <video
                  ref={videoRef}
                  src="/media/zyfrost-hero.mp4"
                  autoPlay
                  loop
                  muted={muted}
                  playsInline
                  preload="auto"
                  onLoadedData={() => setVideoReady(true)}
                  onCanPlay={() => setVideoReady(true)}
                  className={`absolute left-1/2 top-1/2 h-[177.7778%] w-[56.25%] -translate-x-1/2 -translate-y-1/2 rotate-90 object-cover transition-opacity duration-700 ${
                    videoReady ? "opacity-100" : "opacity-0"
                  }`}
                />
              )}
            </div>
          </motion.div>
        </div>

        {/* Subtle Audio Toggle Pill (kept outside mix-blend-screen for crisp UI contrast) */}
        {!reducedMotion && (
          <div className="relative z-20 mt-1 flex w-full max-w-[820px] justify-center px-1 sm:mt-0 sm:justify-end sm:px-4">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={muted ? "Unmute campaign film audio" : "Mute campaign film audio"}
              className="font-tech inline-flex items-center gap-2 border border-white/14 bg-[#050505]/80 px-2.5 py-1 text-[10px] tracking-[0.14em] text-white/60 transition-colors hover:border-white/45 hover:text-white"
            >
              <span
                className={`h-1.5 w-1.5 ${
                  muted ? "bg-white/35" : "animate-pulse bg-[#b7d5ff]"
                }`}
              />
              <span>AUDIO [ {muted ? "OFF" : "ON"} ]</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom Manifesto, Primary CTA & Artefakt-Style Dual Spec Strip */}
      <div className="relative z-20 mx-auto w-full max-w-[1840px] space-y-5 pt-2 sm:space-y-6">
        {/* Centered Manifesto + Primary CTA */}
        <div className="flex flex-col items-center text-center">
          <p className="font-tech max-w-[540px] text-[11px] leading-[1.55] tracking-[0.14em] text-white/85 sm:text-[13px]">
            <ScrambleText
              text="FROZEN IN CHROME. SCULPTED IN LIGHT."
              triggerKey={ctaHovered}
              duration={480}
              delay={180}
            />
            <br />
            <ScrambleText
              text="ORBITAL SILHOUETTE. SIGNATURE EDITION."
              triggerKey={ctaHovered}
              duration={520}
              delay={260}
            />
          </p>

          <div className="mt-4 flex flex-col items-center gap-3.5">
            <button
              type="button"
              onClick={() => scrollTo("#collections", -48)}
              onMouseEnter={() => setCtaHovered((c) => c + 1)}
              data-cursor-label="EXPLORE"
              className="zy-btn zy-btn-invert min-w-[205px]"
            >
              <ScrambleText
                text="EXPLORE ARCHIVE"
                triggerOnView={false}
                triggerOnHover
                duration={320}
              />
              <CaretDownIcon className="h-2 w-2.5" />
            </button>

            {/* Minimal Animated Scroll Indicator */}
            <button
              type="button"
              aria-label="Scroll to Details Matter section"
              onClick={() => scrollTo("#details", -40)}
              className="group flex flex-col items-center gap-1.5 pt-1 text-white/40 transition-colors hover:text-white/80"
            >
              <span className="relative block h-7 w-px overflow-hidden bg-white/15">
                <motion.span
                  aria-hidden="true"
                  animate={reducedMotion ? undefined : { y: ["-100%", "220%"] }}
                  transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-x-0 top-0 h-3 bg-gradient-to-b from-transparent via-[#b7d5ff] to-white"
                />
              </span>
            </button>
          </div>
        </div>

        {/* Bottom-Left & Bottom-Right Architectural Dual-Cell Spec Strip */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:flex lg:items-stretch lg:justify-between">
          {/* Left Spec Box */}
          <div className="grid grid-cols-[90px_1fr] border border-white/14 bg-[#050505]/70 backdrop-blur-sm sm:grid-cols-[108px_1fr] lg:w-[390px]">
            <div className="flex flex-col items-center justify-center gap-1.5 border-r border-white/14 px-3 py-3 text-white/85">
              <GlobeIcon className="h-4 w-7 text-white/85" />
              <span className="font-tech text-[10px] tracking-[0.14em] text-white/80">
                {BRAND.established}
              </span>
            </div>
            <div className="flex items-center px-4 py-3">
              <p className="font-tech text-[10px] leading-[1.5] tracking-[0.12em] text-white/75 sm:text-[11px]">
                {BRAND.tagline}
                <br />
                {BRAND.division}.
                <br />
                ZYFROST.DXB.
              </p>
            </div>
          </div>

          {/* Right Spec Box */}
          <div className="grid grid-cols-[64px_1fr] border border-white/14 bg-[#050505]/70 backdrop-blur-sm lg:w-[350px]">
            <div className="flex items-center justify-center border-r border-white/14 p-3 text-white/85">
              <CrosshairIcon className="h-5 w-5 text-white/85" />
            </div>
            <div className="flex items-center px-4 py-3">
              <p className="font-tech text-[10px] leading-[1.5] tracking-[0.12em] text-white/75 sm:text-[11px]">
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
