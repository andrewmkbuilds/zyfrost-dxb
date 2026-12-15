import React from "react";

interface IconProps {
  className?: string;
}

export function CornerBracket({
  position,
  className = "h-[11px] w-[11px]",
}: {
  position: "tl" | "tr" | "bl" | "br";
  className?: string;
}) {
  const rotate = {
    tl: "rotate-0",
    tr: "rotate-90",
    br: "rotate-180",
    bl: "-rotate-90",
  }[position];

  return (
    <svg
      viewBox="0 0 11 11"
      fill="none"
      aria-hidden="true"
      className={`${className} ${rotate} text-white/55`}
    >
      <path d="M10.5 0.5H0.5V10.5" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function ArrowRightIcon({ className = "h-3 w-3" }: IconProps) {
  return (
    <svg viewBox="0 0 14 10" fill="none" aria-hidden="true" className={className}>
      <path
        d="M1 5H12.5M12.5 5L8.5 1M12.5 5L8.5 9"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function CaretDownIcon({ className = "h-2.5 w-2.5" }: IconProps) {
  return (
    <svg viewBox="0 0 10 6" fill="none" aria-hidden="true" className={className}>
      <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function PlusIcon({ className = "h-3.5 w-3.5" }: IconProps) {
  return (
    <svg viewBox="0 0 13 13" fill="none" aria-hidden="true" className={className}>
      <path d="M6.5 1V12M1 6.5H12" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function GlobeIcon({ className = "h-5 w-8" }: IconProps) {
  return (
    <svg viewBox="0 0 36 22" fill="none" aria-hidden="true" className={className}>
      <ellipse cx="18" cy="11" rx="16" ry="9.5" stroke="currentColor" strokeWidth="1.1" />
      <ellipse cx="18" cy="11" rx="7.5" ry="9.5" stroke="currentColor" strokeWidth="1.1" />
      <path d="M2 11H34" stroke="currentColor" strokeWidth="1.1" />
      <path d="M5.5 6.2C9.5 7.5 26.5 7.5 30.5 6.2" stroke="currentColor" strokeWidth="0.9" />
      <path d="M5.5 15.8C9.5 14.5 26.5 14.5 30.5 15.8" stroke="currentColor" strokeWidth="0.9" />
    </svg>
  );
}

export function CrosshairIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 22 22" fill="none" aria-hidden="true" className={className}>
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.1" />
      <path d="M11 1V6M11 16V21M1 11H6M16 11H21" stroke="currentColor" strokeWidth="1.1" />
      <circle cx="11" cy="11" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function DetailWireframeIcon({
  name,
  className = "h-7 w-7",
}: {
  name: "crystal" | "orbit" | "relief" | "chain" | "division";
  className?: string;
}) {
  switch (name) {
    case "crystal":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M16 3L27 12L16 29L5 12L16 3Z" stroke="currentColor" strokeWidth="1.2" />
          <path d="M5 12H27M16 3L11.5 12L16 29L20.5 12L16 3Z" stroke="currentColor" strokeWidth="1" />
        </svg>
      );
    case "orbit":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <ellipse
            cx="16"
            cy="16"
            rx="13"
            ry="5.5"
            transform="rotate(-24 16 16)"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M16 7L17.6 13.4L24 15L17.6 16.6L16 23L14.4 16.6L8 15L14.4 13.4L16 7Z"
            stroke="currentColor"
            strokeWidth="1.2"
          />
        </svg>
      );
    case "relief":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <polygon points="16,4 28,11 28,21 16,28 4,21 4,11" stroke="currentColor" strokeWidth="1.2" />
          <path d="M16 4V16M28 11L16 16M4 11L16 16M16 16V28" stroke="currentColor" strokeWidth="1" />
        </svg>
      );
    case "chain":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <rect
            x="6"
            y="12"
            width="12"
            height="8"
            rx="4"
            transform="rotate(-35 12 16)"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <rect
            x="14"
            y="12"
            width="12"
            height="8"
            rx="4"
            transform="rotate(-35 20 16)"
            stroke="currentColor"
            strokeWidth="1.2"
          />
        </svg>
      );
    case "division":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M5 10V5H10M22 5H27V10M27 22V27H22M10 27H5V22" stroke="currentColor" strokeWidth="1.2" />
          <path d="M10 11H22L10 21H22" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );
  }
}

export function CraftWireframeIcon({
  name,
  className = "h-7 w-7",
}: {
  name: "surface" | "lattice" | "core" | "substrate" | "base";
  className?: string;
}) {
  switch (name) {
    case "surface":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M16 5L28 12L16 19L4 12L16 5Z" stroke="currentColor" strokeWidth="1.2" />
          <path d="M16 9L22 12.5L16 16L10 12.5L16 9Z" stroke="currentColor" strokeWidth="1" />
          <path d="M6 20L16 26L26 20" stroke="currentColor" strokeWidth="1" strokeOpacity="0.45" />
        </svg>
      );
    case "lattice":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <rect x="6" y="6" width="20" height="20" stroke="currentColor" strokeWidth="1.2" />
          <path d="M6 12.6H26M6 19.3H26M12.6 6V26M19.3 6V26" stroke="currentColor" strokeWidth="1" />
        </svg>
      );
    case "core":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M16 4L27 10V22L16 28L5 22V10L16 4Z" stroke="currentColor" strokeWidth="1.2" />
          <path d="M16 10L22 13.5V18.5L16 22L10 18.5V13.5L16 10Z" stroke="currentColor" strokeWidth="1" />
        </svg>
      );
    case "substrate":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M4 13L16 7L28 13L16 19L4 13Z" stroke="currentColor" strokeWidth="1.2" />
          <path d="M4 19L16 25L28 19" stroke="currentColor" strokeWidth="1.2" />
          <path d="M10 16L16 13L22 16" stroke="currentColor" strokeWidth="1" strokeOpacity="0.6" />
        </svg>
      );
    case "base":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M5 20L16 26L27 20" stroke="currentColor" strokeWidth="1.2" />
          <path d="M5 15L16 21L27 15L16 9L5 15Z" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="16" cy="15" r="2" fill="currentColor" />
        </svg>
      );
  }
}
