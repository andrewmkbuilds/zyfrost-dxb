"use client";

import React, { useEffect, useRef, useState } from "react";
import { useIsTouchDevice, useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Minimal architectural reticle cursor for fine-pointer desktop environments.
 * Never obscures native pointer affordance; adapts smoothly to interactive targets.
 */
export function CustomCursor() {
  const isTouch = useIsTouchDevice();
  const reducedMotion = useReducedMotion();
  const outerRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    if (isTouch || reducedMotion) return;

    let mx = -100;
    let my = -100;
    let ox = -100;
    let oy = -100;
    let rafId: number | null = null;
    let active = false;

    const animate = () => {
      ox += (mx - ox) * 0.18;
      oy += (my - oy) * 0.18;

      if (outerRef.current) {
        outerRef.current.style.transform = `translate3d(${ox}px, ${oy}px, 0) translate(-50%, -50%)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      }

      if (Math.abs(mx - ox) > 0.1 || Math.abs(my - oy) > 0.1) {
        rafId = requestAnimationFrame(animate);
      } else {
        rafId = null;
      }
    };

    const wake = () => {
      if (rafId === null) rafId = requestAnimationFrame(animate);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!active) {
        active = true;
        ox = e.clientX;
        oy = e.clientY;
        setVisible(true);
      }
      mx = e.clientX;
      my = e.clientY;
      wake();

      const target = e.target as HTMLElement | null;
      const inDialog = Boolean(target?.closest("[role='dialog']"));
      if (inDialog) {
        setCursorLabel(null);
        setInteractive(false);
        return;
      }
      const labelled = target?.closest<HTMLElement>("[data-cursor-label]");
      const clickable = target?.closest("a, button, input, [role='button'], [data-cursor='interactive']");
      setCursorLabel(labelled?.getAttribute("data-cursor-label") ?? null);
      setInteractive(Boolean(labelled || clickable));
    };

    const onDown = () => {
      setCursorLabel(null);
    };

    const onLeave = () => {
      active = false;
      setVisible(false);
      setInteractive(false);
      setCursorLabel(null);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("mouseleave", onLeave);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [isTouch, reducedMotion]);

  if (isTouch || reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[55] transition-opacity duration-300 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Crisp center dot */}
      <div
        ref={dotRef}
        className={`fixed left-0 top-0 transition-[width,height,background-color] duration-200 ${
          interactive
            ? "h-1.5 w-1.5 bg-[#b7d5ff]"
            : "h-1 w-1 bg-white/85"
        }`}
      />

      {/* Precision hairline corner reticle */}
      <div
        ref={outerRef}
        className={`fixed left-0 top-0 flex items-center justify-center transition-[width,height,border-color,background-color] duration-200 ease-out ${
          cursorLabel
            ? "h-8 min-w-[74px] border border-white/55 bg-[#050505]/85 px-2.5 backdrop-blur-sm"
            : interactive
            ? "h-9 w-9 border border-[#b7d5ff]/75 bg-[#b7d5ff]/[0.05]"
            : "h-6 w-6 border border-white/28"
        }`}
      >
        {cursorLabel && (
          <span className="font-tech text-[10px] tracking-[0.14em] text-white">
            {cursorLabel}
          </span>
        )}
      </div>
    </div>
  );
}
