"use client";

import React, { useEffect, useRef, useState } from "react";
import { useScrambleText } from "@/hooks/useScrambleText";

interface ScrambleTextProps {
  text: string;
  className?: string;
  as?: "span" | "p" | "h1" | "h2" | "h3" | "div";
  triggerOnView?: boolean;
  triggerOnHover?: boolean;
  triggerKey?: string | number;
  duration?: number;
  delay?: number;
}

export function ScrambleText({
  text,
  className = "",
  as: Tag = "span",
  triggerOnView = true,
  triggerOnHover = false,
  triggerKey,
  duration = 560,
  delay = 0,
}: ScrambleTextProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(!triggerOnView);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (!triggerOnView) return;
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [triggerOnView]);

  const { display, trigger } = useScrambleText(text, inView, {
    duration,
    delay,
  });

  useEffect(() => {
    if (triggerKey !== undefined && inView) {
      trigger();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerKey]);

  const handleMouseEnter = () => {
    if (triggerOnHover) {
      setCycle((c) => c + 1);
      trigger();
    }
  };

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      className={className}
      onMouseEnter={handleMouseEnter}
      data-scramble-cycle={cycle}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{display}</span>
    </Tag>
  );
}
