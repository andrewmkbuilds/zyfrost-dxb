"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ARCHIVE_PIECES, type ArchivePiece } from "@/data/zyfrost";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSelection } from "@/hooks/useSelectionStore";
import { ScrambleText } from "@/components/core/ScrambleText";
import { ArrowRightIcon, PlusIcon } from "@/components/core/WireframeIcons";

function ArchiveCard({ piece }: { piece: ArchivePiece }) {
  const { isSelected, toggleSelection, inspectPiece } = useSelection();
  const reducedMotion = useReducedMotion();
  const [viewIndex, setViewIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [hoverCycle, setHoverCycle] = useState(0);
  const [videoReady, setVideoReady] = useState(false);
  const [inViewport, setInViewport] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cardRef = useRef<HTMLLIElement | null>(null);

  const selected = isSelected(piece.id);
  const activeView = piece.views[viewIndex];

  // Lazy-activate & pause offscreen card video for clean GPU & network budget
  useEffect(() => {
    if (piece.mediaType !== "video" || reducedMotion) return;
    const el = cardRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInViewport(true);
          videoRef.current?.play().catch(() => {});
        } else {
          videoRef.current?.pause();
        }
      },
      { threshold: 0.05, rootMargin: "240px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [piece.mediaType, reducedMotion]);

  const handleSelectView = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setViewIndex(idx);
    const targetView = piece.views[idx];
    if (piece.mediaType === "video" && videoRef.current && targetView.videoTime !== undefined) {
      videoRef.current.currentTime = targetView.videoTime;
      videoRef.current.play().catch(() => {});
    }
  };

  const handleEnter = () => {
    setHovered(true);
    setHoverCycle((c) => c + 1);
  };

  return (
    <li
      ref={cardRef}
      onMouseEnter={handleEnter}
      onMouseLeave={() => setHovered(false)}
      className="group relative flex flex-col justify-between border-b border-white/14 bg-[#050505]/72 transition-colors duration-300 hover:bg-white/[0.025] sm:border-r sm:last:border-r-0 lg:border-b-0 lg:border-r lg:last:border-r-0"
    >
      {/* Top Bar: Index + Selection Bookmark Toggle */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <span className="font-tech text-[11px] tracking-[0.14em] text-white/42 transition-colors group-hover:text-[#b7d5ff]">
          {piece.index}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleSelection(piece.id);
          }}
          aria-label={
            selected
              ? `Remove ${piece.title} from selection`
              : `Add ${piece.title} to selection`
          }
          aria-pressed={selected}
          className={`flex h-7 w-7 items-center justify-center border transition-all duration-200 ${
            selected
              ? "border-[#b7d5ff] bg-[#b7d5ff]/15 text-[#b7d5ff]"
              : "border-transparent text-white/50 hover:border-white/25 hover:text-white"
          }`}
        >
          <PlusIcon
            className={`h-3 w-3 transition-transform duration-300 ${
              selected ? "rotate-45" : ""
            }`}
          />
        </button>
      </div>

      {/* Title & Edition Row */}
      <div className="flex items-start justify-between gap-3 px-4 pt-4">
        <h3
          aria-label={piece.title}
          className="font-tech min-h-[2.6em] text-[13px] leading-[1.32] tracking-[0.11em] text-white sm:text-[14px]"
        >
          <ScrambleText
            text={piece.title}
            triggerKey={hoverCycle}
            duration={440}
          />
        </h3>
        <span className="font-tech shrink-0 text-[11px] tracking-[0.12em] text-white/45">
          {piece.edition}
        </span>
      </div>

      {/* Center Visual Stage + Artefakt Right-Edge 4-Square View Selector */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => inspectPiece(piece, viewIndex)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inspectPiece(piece, viewIndex);
          }
        }}
        data-cursor-label="INSPECT"
        aria-label={`Inspect ${piece.title}`}
        className="relative mx-4 my-4 aspect-square cursor-pointer overflow-hidden focus-visible:outline focus-visible:outline-1 focus-visible:outline-white"
      >
        {/* Subtle Radial Ice Backlight Intensifying on Hover */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(155,196,255,0.16),transparent_70%)] blur-xl transition-opacity duration-500 ${
            hovered ? "opacity-100" : "opacity-35"
          }`}
        />

        {/* Genuine Client Asset Stage (outer blend so pure black dissolves seamlessly into lattice) */}
        <div
          className={`relative h-full w-full overflow-hidden ${
            piece.id === "frozen-division-emblem" ? "" : "mix-blend-screen"
          }`}
        >
          {piece.mediaType === "video" && !reducedMotion ? (
            <div
              className="zy-media-mask relative h-full w-full transition-transform duration-700 ease-out"
              style={{
                transform: `scale(${hovered ? activeView.scale * 1.06 : activeView.scale})`,
              }}
            >
              {/* Upright studio fallback visible until video decodes (zero sideways poster flash!) */}
              <img
                src={piece.poster || "/media/zyfrost-pendant.webp"}
                alt={`${piece.title} preview`}
                loading="lazy"
                className={`pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${
                  videoReady ? "opacity-0" : "opacity-100"
                }`}
              />
              {inViewport && (
                <video
                  ref={videoRef}
                  src={piece.src}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  onLoadedData={() => setVideoReady(true)}
                  onPlaying={() => setVideoReady(true)}
                  className={`absolute left-1/2 top-1/2 h-[128%] w-[72%] -translate-x-1/2 -translate-y-1/2 rotate-90 object-cover transition-opacity duration-500 ${
                    videoReady ? "opacity-100" : "opacity-0"
                  }`}
                />
              )}
            </div>
          ) : (
            <img
              src={piece.mediaType === "video" ? piece.poster || piece.src : piece.src}
              alt={`${piece.title} — ${activeView.label}`}
              loading="lazy"
              className="h-full w-full object-contain transition-[transform,filter] duration-700 ease-out"
              style={{
                transformOrigin: activeView.objectPosition,
                transform: `scale(${hovered ? activeView.scale * 1.06 : activeView.scale})`,
                filter: activeView.filter,
              }}
            />
          )}
        </div>

        {/* Active View Micro-Caption */}
        <div className="pointer-events-none absolute bottom-2 left-2 bg-[#050505]/75 px-1.5 py-0.5 backdrop-blur-sm">
          <span className="font-tech text-[9px] tracking-[0.14em] text-white/60">
            {activeView.label}
          </span>
        </div>

        {/* Exact Artefakt Right-Edge Vertical 4-Square View Selector (Accessible 28px Hit Area) */}
        <div
          className="absolute right-1.5 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-0.5"
          role="group"
          aria-label={`Camera views for ${piece.title}`}
        >
          {piece.views.map((v, idx) => {
            const isCurrent = idx === viewIndex;
            return (
              <button
                key={v.id}
                type="button"
                aria-label={`View ${idx + 1} of 4: ${v.label}`}
                aria-pressed={isCurrent}
                onClick={(e) => handleSelectView(idx, e)}
                className="group/dot flex h-7 w-7 items-center justify-center focus-visible:outline focus-visible:outline-1 focus-visible:outline-white"
              >
                <span
                  className={`block h-2.5 w-2.5 border transition-all duration-200 ${
                    isCurrent
                      ? "border-white bg-white shadow-[0_0_10px_rgba(183,213,255,0.65)]"
                      : "border-white/40 bg-[#050505]/70 group-hover/dot:border-white/85"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Action Strip: Resting 2 Attribute Pills -> Hover Full-Width CTA (Exact Artefakt Morph) */}
      <div className="relative px-4 pb-4 pt-1">
        {/* Desktop Resting Pills vs Hover CTA */}
        <div className="relative hidden h-[42px] lg:block">
          <motion.div
            initial={false}
            animate={{
              opacity: hovered ? 0 : 1,
              y: hovered ? 4 : 0,
            }}
            transition={{ duration: 0.2 }}
            className={`absolute inset-0 grid grid-cols-2 gap-2 ${
              hovered ? "pointer-events-none" : ""
            }`}
          >
            {piece.tags.map((tag) => (
              <span
                key={tag}
                className="font-tech flex items-center justify-center border border-white/14 px-2 text-center text-[10px] tracking-[0.11em] text-white/62"
              >
                {tag}
              </span>
            ))}
          </motion.div>

          <motion.div
            initial={false}
            animate={{
              opacity: hovered ? 1 : 0,
              y: hovered ? 0 : -4,
            }}
            transition={{ duration: 0.22 }}
            className={`absolute inset-0 ${hovered ? "" : "pointer-events-none"}`}
          >
            <button
              type="button"
              onClick={() => inspectPiece(piece, viewIndex)}
              className="zy-btn zy-btn-invert h-full w-full justify-between px-3.5 py-0 text-[11px]"
            >
              <ScrambleText
                text="INSPECT PIECE"
                triggerKey={hoverCycle}
                duration={340}
              />
              <ArrowRightIcon className="h-2.5 w-3" />
            </button>
          </motion.div>
        </div>

        {/* Mobile / Tablet Always-Accessible CTA (Matching Artefakt Mobile Video) */}
        <div className="space-y-2.5 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {piece.tags.map((tag) => (
              <span
                key={tag}
                className="font-tech flex items-center justify-center border border-white/12 px-2 py-1.5 text-center text-[10px] tracking-[0.1em] text-white/55"
              >
                {tag}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => inspectPiece(piece, viewIndex)}
            className="zy-btn zy-btn-invert w-full justify-between py-2.5 text-[11px]"
          >
            <span>INSPECT PIECE</span>
            <ArrowRightIcon className="h-2.5 w-3" />
          </button>
        </div>
      </div>
    </li>
  );
}

export function CollectionsSection() {
  const { openReel } = useSelection();

  return (
    <section
      id="collections"
      className="relative z-10 border-t border-white/10 px-5 py-16 sm:px-7 sm:py-20 lg:px-9 lg:py-24"
    >
      <div className="mx-auto max-w-[1680px]">
        {/* Section Header Row */}
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end lg:mb-14">
          <h2
            aria-label="COLLECTIONS."
            className="font-display text-[clamp(2.4rem,4.6vw,4.3rem)] font-medium uppercase text-white"
          >
            <ScrambleText text="COLLECTIONS." duration={620} />
          </h2>

          <p className="font-tech max-w-[300px] text-[11px] leading-[1.55] tracking-[0.12em] text-white/58 sm:text-right sm:text-[12px]">
            SIGNATURE ARCHIVE
            <br />
            CAMPAIGN VISUAL STUDIES,
            <br />
            MOTION AND IDENTITY.
          </p>
        </div>

        {/* 4-Column Sharp Architectural Grid */}
        <ol className="grid grid-cols-1 border border-white/14 sm:grid-cols-2 lg:grid-cols-4">
          {ARCHIVE_PIECES.map((piece) => (
            <ArchiveCard key={piece.id} piece={piece} />
          ))}
        </ol>

        {/* Bottom Centered Archive Reel Button */}
        <div className="mt-10 flex justify-center lg:mt-12">
          <button
            type="button"
            onClick={openReel}
            data-cursor-label="WATCH"
            className="zy-btn zy-btn-invert min-w-[240px]"
          >
            <ScrambleText
              text="VIEW FULL ARCHIVE"
              triggerOnView={false}
              triggerOnHover
              duration={360}
            />
            <ArrowRightIcon className="h-2.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
