"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./useReducedMotion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*<>+/";

interface ScrambleOptions {
  duration?: number;
  speed?: number;
  delay?: number;
}

export function useScrambleText(
  target: string,
  active: boolean,
  options: ScrambleOptions = {}
) {
  const { duration = 560, speed = 28, delay = 0 } = options;
  const reducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(target);
  const rafRef = useRef<number | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runScramble = useCallback(
    (text: string) => {
      if (reducedMotion) {
        setDisplay(text);
        return;
      }

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (timeoutRef.current !== null) clearTimeout(timeoutRef.current);

      const startWork = () => {
        const startTime = performance.now();
        let lastStep = 0;

        const frame = (now: number) => {
          const elapsed = now - startTime;
          const progress = Math.min(elapsed / duration, 1);

          if (now - lastStep >= speed || progress >= 1) {
            lastStep = now;
            const resolvedCount = Math.floor(progress * text.length);
            let out = "";
            for (let i = 0; i < text.length; i++) {
              const ch = text[i];
              if (ch === " " || ch === "\n" || ch === "." || ch === "/" || ch === "-") {
                out += ch;
              } else if (i < resolvedCount) {
                out += ch;
              } else if (i < resolvedCount + 6 || progress > 0.12) {
                out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
              } else {
                out += GLYPHS[(i * 7 + Math.floor(elapsed / 35)) % GLYPHS.length];
              }
            }
            setDisplay(progress >= 1 ? text : out);
          }

          if (progress < 1) {
            rafRef.current = requestAnimationFrame(frame);
          } else {
            rafRef.current = null;
          }
        };

        rafRef.current = requestAnimationFrame(frame);
      };

      if (delay > 0) {
        timeoutRef.current = setTimeout(startWork, delay);
      } else {
        startWork();
      }
    },
    [delay, duration, reducedMotion, speed]
  );

  useEffect(() => {
    if (active) {
      runScramble(target);
    } else {
      setDisplay(target);
    }

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (timeoutRef.current !== null) clearTimeout(timeoutRef.current);
    };
  }, [active, target, runScramble]);

  const trigger = useCallback(() => {
    runScramble(target);
  }, [runScramble, target]);

  return { display, trigger };
}
