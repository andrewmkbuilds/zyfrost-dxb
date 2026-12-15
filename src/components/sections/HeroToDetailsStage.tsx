"use client";

import React, { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useIsTouchDevice, useReducedMotion } from "@/hooks/useReducedMotion";
import { HeroSection } from "@/components/sections/HeroSection";
import { DetailsSection } from "@/components/sections/DetailsSection";

gsap.registerPlugin(ScrollTrigger);

const HeroNecklace3D = dynamic(
  () => import("@/components/three/HeroNecklace3D").then((m) => m.HeroNecklace3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center mix-blend-screen">
        <img
          src="/media/zyfrost-pendant.webp"
          alt="ZYFROST silver chain and chrome orbital pendant"
          fetchPriority="high"
          className="h-full max-h-[460px] w-auto object-contain opacity-90"
        />
      </div>
    ),
  }
);

/**
 * Shared Hero + Details Matter continuous 3D choreography container (Artefakt pattern).
 * Renders ONE single persistent sticky WebGL canvas across both sections so the exact
 * same 3D silver ZYFROST necklace smoothly rotates and glides horizontally from Hero center
 * into the open left space of DETAILS MATTER. without remounting, jumping, or duplicating.
 */
export function HeroToDetailsStage() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasStickyRef = useRef<HTMLDivElement | null>(null);
  const travelProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const activeFeatureRef = useRef<number | null>(null);

  const reducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();

  // Unified pointer parallax feeding the single persistent 3D necklace
  useEffect(() => {
    if (reducedMotion || isTouch) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointerRef.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      };
    };

    const onLeave = () => {
      pointerRef.current = { x: 0, y: 0 };
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [reducedMotion, isTouch]);

  // GSAP ScrollTrigger synchronizing continuous Hero -> Left Details horizontal travel
  useEffect(() => {
    if (reducedMotion) return;

    const mm = gsap.matchMedia();

    // Desktop (>= 1024px): Persistent full-viewport sticky 3D necklace travels seamlessly
    // from Hero center (0) -> Left open space of Details Matter (1) at a normal, natural speed,
    // then STOPS horizontal travel completely once settled while continuing slow in-place 3D rotation!
    mm.add("(min-width: 1024px)", () => {
      const detailsEl = stageRef.current?.querySelector("#details");
      if (!detailsEl) return;
      if (canvasStickyRef.current) canvasStickyRef.current.style.opacity = "1";

      // Direct Lenis-synced ScrollTrigger (scrub: true avoids sluggish double-smoothing lag)
      ScrollTrigger.create({
        trigger: detailsEl,
        start: "top 96%",
        end: "top 16%",
        scrub: true,
        onUpdate: (self) => {
          travelProgressRef.current = self.progress;
        },
      });
    });

    // Tablet & Mobile (< 1024px): Hero stays centered; gracefully fades canvas out as stacked mobile Details enters
    mm.add("(max-width: 1023px)", () => {
      const detailsEl = stageRef.current?.querySelector("#details");
      if (!detailsEl || !canvasStickyRef.current) return;

      ScrollTrigger.create({
        trigger: detailsEl,
        start: "top bottom",
        end: "top 35%",
        scrub: 0.5,
        onUpdate: (self) => {
          travelProgressRef.current = self.progress * 0.4;
          if (canvasStickyRef.current) {
            canvasStickyRef.current.style.opacity = String(
              Math.max(0, 1 - self.progress * 1.25)
            );
          }
        },
      });
    });

    return () => {
      if (canvasStickyRef.current) canvasStickyRef.current.style.opacity = "1";
      mm.revert();
    };
  }, [reducedMotion]);

  return (
    <div ref={stageRef} className="relative">
      {/* Absolute full-stage sticky track (exact Hero + Details bounds, ZERO negative bottom margin):
          The sticky h-[100svh] canvas stops cleanly at the bottom of #details and glides upward
          1-to-1 with Details Matter — zero bleed or ghosting over Collections! */}
      <div className="pointer-events-none absolute inset-0 z-10">
        <div
          ref={canvasStickyRef}
          className="sticky top-0 h-[100svh] w-full"
        >
          <HeroNecklace3D
            travelProgressRef={travelProgressRef}
            pointerRef={pointerRef}
            activeFeatureRef={activeFeatureRef}
          />
        </div>
      </div>

      {/* Section 1: Hero (Graffiti watermark z-0 behind 3D canvas; interactive UI z-20 above) */}
      <HeroSection />

      {/* Section 2: Details Matter (Left open pocket receives the live traveling 3D necklace on desktop!) */}
      <DetailsSection activeFeatureRef={activeFeatureRef} />
    </div>
  );
}
