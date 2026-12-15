"use client";

import React, { useEffect, useRef } from "react";
import { useIsTouchDevice, useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Artefakt-authentic fine square lattice grid background that softly illuminates
 * grid lines and micro-intersections under the cursor with cool icy luminance.
 * Auto-pauses RAF when pointer settles to preserve battery & GPU headroom.
 */
export function InteractiveGridBg() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let cellSize = 26;

    const pointer = {
      tx: -1000,
      ty: -1000,
      x: -1000,
      y: -1000,
      alpha: 0,
      targetAlpha: 0,
    };

    let rafId: number | null = null;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Base fine square lattice (subtle, editorial dark luxury tone)
      ctx.strokeStyle = "rgba(255, 255, 255, 0.026)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0.5; x < width; x += cellSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0.5; y < height; y += cellSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // 2. Cursor-illuminated lattice glow (controlled cool silver-ice radiance)
      if (!isTouch && !reducedMotion && pointer.alpha > 0.005) {
        const radius = 225;
        const px = pointer.x;
        const py = pointer.y;
        const a = pointer.alpha;

        // Soft ambient radial ice-chrome wash
        const wash = ctx.createRadialGradient(px, py, 0, px, py, radius);
        wash.addColorStop(0, `rgba(155, 196, 255, ${0.048 * a})`);
        wash.addColorStop(0.5, `rgba(110, 152, 235, ${0.018 * a})`);
        wash.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = wash;
        ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2);

        // Illuminated grid lines clipped to cursor neighborhood
        const startX = Math.max(0, Math.floor((px - radius) / cellSize) * cellSize);
        const endX = Math.min(width, Math.ceil((px + radius) / cellSize) * cellSize);
        const startY = Math.max(0, Math.floor((py - radius) / cellSize) * cellSize);
        const endY = Math.min(height, Math.ceil((py + radius) / cellSize) * cellSize);

        const lineGrad = ctx.createRadialGradient(px, py, 0, px, py, radius);
        lineGrad.addColorStop(0, `rgba(218, 234, 255, ${0.16 * a})`);
        lineGrad.addColorStop(0.55, `rgba(160, 198, 255, ${0.07 * a})`);
        lineGrad.addColorStop(1, "rgba(160, 198, 255, 0)");

        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = startX + 0.5; x <= endX; x += cellSize) {
          ctx.moveTo(x, startY);
          ctx.lineTo(x, endY);
        }
        for (let y = startY + 0.5; y <= endY; y += cellSize) {
          ctx.moveTo(startX, y);
          ctx.lineTo(endX, y);
        }
        ctx.stroke();

        // Subtle crisp intersection ticks near cursor
        const dotRadius = radius * 0.62;
        for (let x = startX; x <= endX; x += cellSize) {
          for (let y = startY; y <= endY; y += cellSize) {
            const dx = x - px;
            const dy = y - py;
            const dist = Math.hypot(dx, dy);
            if (dist < dotRadius) {
              const falloff = 1 - dist / dotRadius;
              const strength = falloff * falloff * a;
              if (strength > 0.05) {
                ctx.fillStyle = `rgba(226, 239, 255, ${0.28 * strength})`;
                ctx.fillRect(x - 0.5, y - 0.5, 2, 2);
              }
            }
          }
        }
      }
    };

    const tick = () => {
      pointer.x += (pointer.tx - pointer.x) * 0.14;
      pointer.y += (pointer.ty - pointer.y) * 0.14;
      pointer.alpha += (pointer.targetAlpha - pointer.alpha) * 0.1;

      draw();

      const settled =
        Math.abs(pointer.tx - pointer.x) < 0.25 &&
        Math.abs(pointer.ty - pointer.y) < 0.25 &&
        Math.abs(pointer.targetAlpha - pointer.alpha) < 0.005;

      if (!settled) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const wake = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cellSize = width < 768 ? 22 : 26;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (pointer.x < -500) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.targetAlpha = 1;
      wake();
    };

    const onLeave = () => {
      pointer.targetAlpha = 0;
      wake();
    };

    resize();
    window.addEventListener("resize", resize);
    if (!isTouch && !reducedMotion) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("mouseleave", onLeave);
    }

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [isTouch, reducedMotion]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      />
      {/* Controlled top-center studio atmosphere & perimeter edge vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_75%_52%_at_50%_0%,rgba(128,168,255,0.048),transparent_60%),radial-gradient(ellipse_90%_90%_at_50%_50%,transparent_58%,rgba(0,0,0,0.68)_100%)]"
      />
      <div
        aria-hidden="true"
        className="zy-grain pointer-events-none fixed inset-0 z-0 opacity-[0.025]"
      />
    </>
  );
}
