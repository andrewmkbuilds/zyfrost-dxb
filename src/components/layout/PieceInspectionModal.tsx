"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ARCHIVE_PIECES, BRAND } from "@/data/zyfrost";
import { useSelection } from "@/hooks/useSelectionStore";
import { ScrambleText } from "@/components/core/ScrambleText";
import { ArrowRightIcon, PlusIcon } from "@/components/core/WireframeIcons";

export function PieceInspectionModal() {
  const {
    inspectedPiece,
    inspectedViewIndex,
    closeInspection,
    inspectPiece,
    isSelected,
    toggleSelection,
    isReelOpen,
    closeReel,
  } = useSelection();

  const [viewIndex, setViewIndex] = useState(inspectedViewIndex);
  const [reelMuted, setReelMuted] = useState(true);
  const [modalVideoReady, setModalVideoReady] = useState(false);
  const [reelVideoReady, setReelVideoReady] = useState(false);
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);
  const reelVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setViewIndex(inspectedViewIndex);
    setModalVideoReady(false);
  }, [inspectedPiece, inspectedViewIndex]);

  useEffect(() => {
    if (isReelOpen) setReelVideoReady(false);
  }, [isReelOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (inspectedPiece) closeInspection();
        if (isReelOpen) closeReel();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inspectedPiece, isReelOpen, closeInspection, closeReel]);

  const handleSwitchView = (idx: number) => {
    setViewIndex(idx);
    if (
      inspectedPiece?.mediaType === "video" &&
      modalVideoRef.current &&
      inspectedPiece.views[idx]?.videoTime !== undefined
    ) {
      modalVideoRef.current.currentTime = inspectedPiece.views[idx].videoTime!;
      modalVideoRef.current.play().catch(() => {});
    }
  };

  const navigatePiece = (dir: -1 | 1) => {
    if (!inspectedPiece) return;
    const cur = ARCHIVE_PIECES.findIndex((p) => p.id === inspectedPiece.id);
    const next = (cur + dir + ARCHIVE_PIECES.length) % ARCHIVE_PIECES.length;
    inspectPiece(ARCHIVE_PIECES[next], 0);
  };

  const activeView = inspectedPiece ? inspectedPiece.views[viewIndex] : null;
  const saved = inspectedPiece ? isSelected(inspectedPiece.id) : false;

  return (
    <>
      {/* Piece Inspection Editorial Lightbox */}
      <AnimatePresence>
        {inspectedPiece && activeView && (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 lg:p-10"
            role="dialog"
            aria-modal="true"
            aria-label={`Inspect ${inspectedPiece.title}`}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeInspection}
              className="absolute inset-0 bg-black/88 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 12 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-20 grid max-h-[92vh] w-full max-w-[1160px] grid-cols-1 overflow-y-auto border border-white/20 bg-[#050608] lg:grid-cols-12 lg:overflow-hidden"
            >
              {/* Left Visual Viewport */}
              <div className="relative flex min-h-[300px] items-center justify-center border-b border-white/14 bg-black p-6 sm:min-h-[420px] lg:col-span-7 lg:min-h-[560px] lg:border-b-0 lg:border-r">
                <div className="relative aspect-square w-full max-w-[480px] overflow-hidden">
                  {inspectedPiece.mediaType === "video" ? (
                    <div
                      className="relative h-full w-full transition-transform duration-700 ease-out"
                      style={{ transform: `scale(${activeView.scale})` }}
                    >
                      <img
                        src={inspectedPiece.poster || "/media/zyfrost-pendant.webp"}
                        alt={inspectedPiece.title}
                        className={`pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${
                          modalVideoReady ? "opacity-0" : "opacity-100"
                        }`}
                      />
                      <video
                        ref={modalVideoRef}
                        src={inspectedPiece.src}
                        autoPlay
                        loop
                        muted
                        playsInline
                        onLoadedData={() => setModalVideoReady(true)}
                        onPlaying={() => setModalVideoReady(true)}
                        className={`absolute left-1/2 top-1/2 h-[112%] w-[63%] -translate-x-1/2 -translate-y-1/2 rotate-90 object-cover transition-opacity duration-500 ${
                          modalVideoReady ? "opacity-100" : "opacity-0"
                        }`}
                      />
                    </div>
                  ) : (
                    <img
                      src={inspectedPiece.src}
                      alt={`${inspectedPiece.title} — ${activeView.label}`}
                      className="h-full w-full object-contain transition-[transform,filter] duration-700 ease-out"
                      style={{
                        transformOrigin: activeView.objectPosition,
                        transform: `scale(${activeView.scale})`,
                        filter: activeView.filter,
                      }}
                    />
                  )}
                </div>

                {/* Top-Left Study Stamp */}
                <div className="font-tech absolute left-4 top-4 border border-white/14 bg-[#050505]/85 px-2.5 py-1 text-[10px] tracking-[0.14em] text-white/70">
                  {inspectedPiece.index} // {activeView.label}
                </div>
              </div>

              {/* Right Editorial Specification Panel */}
              <div className="relative z-20 flex flex-col justify-between p-5 sm:p-7 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between border-b border-white/12 pb-4">
                    <span className="font-tech text-[11px] tracking-[0.14em] text-[#b7d5ff]">
                      {inspectedPiece.edition} // {BRAND.division}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        closeInspection();
                      }}
                      className="font-tech cursor-pointer border border-white/24 px-3 py-1.5 text-[10px] tracking-[0.14em] text-white/85 transition-colors hover:border-white hover:bg-white hover:text-[#050505]"
                    >
                      CLOSE [ ESC ]
                    </button>
                  </div>

                  <h2
                    aria-label={inspectedPiece.title}
                    className="font-display mt-6 text-2xl font-medium uppercase text-white sm:text-3xl"
                  >
                    <ScrambleText
                      text={inspectedPiece.title}
                      triggerOnView={false}
                      triggerKey={inspectedPiece.id}
                      duration={440}
                    />
                  </h2>

                  <p className="font-tech mt-2 text-[10.5px] tracking-[0.14em] text-white/45">
                    {inspectedPiece.subtitle}
                  </p>

                  <p className="font-tech mt-5 text-[11.5px] leading-[1.65] tracking-[0.09em] text-white/70">
                    {inspectedPiece.description}
                  </p>

                  {/* 4 Camera / Frame View Selector */}
                  <div className="mt-6">
                    <span className="font-tech block text-[10px] tracking-[0.14em] text-white/45">
                      FRAME ANGLES [ 01 – 04 ]
                    </span>
                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      {inspectedPiece.views.map((view, idx) => (
                        <button
                          key={view.id}
                          type="button"
                          aria-pressed={idx === viewIndex}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSwitchView(idx);
                          }}
                          className={`font-tech cursor-pointer border px-3 py-2 text-left text-[10px] tracking-[0.11em] transition-colors ${
                            idx === viewIndex
                              ? "border-white bg-white text-[#050505]"
                              : "border-white/16 text-white/65 hover:border-white/45 hover:text-white"
                          }`}
                        >
                          0{idx + 1} // {view.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="mt-8 space-y-2.5 border-t border-white/12 pt-5">
                  <button
                    type="button"
                    onClick={() => toggleSelection(inspectedPiece.id)}
                    className={`zy-btn w-full justify-between py-3 text-[11px] ${
                      saved ? "border-[#b7d5ff] text-[#b7d5ff]" : ""
                    }`}
                  >
                    <span>{saved ? "SAVED IN SELECTION" : "ADD TO SELECTION"}</span>
                    <PlusIcon
                      className={`h-3 w-3 transition-transform ${
                        saved ? "rotate-45" : ""
                      }`}
                    />
                  </button>

                  <a
                    href={BRAND.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="zy-btn zy-btn-invert w-full justify-between py-3 text-[11px]"
                  >
                    <span>INQUIRE ON {BRAND.handle}</span>
                    <ArrowRightIcon className="h-2.5 w-3.5" />
                  </a>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => navigatePiece(-1)}
                      className="font-tech text-[10px] tracking-[0.14em] text-white/55 hover:text-white"
                    >
                      ← PREV STUDY
                    </button>
                    <button
                      type="button"
                      onClick={() => navigatePiece(1)}
                      className="font-tech text-[10px] tracking-[0.14em] text-white/55 hover:text-white"
                    >
                      NEXT STUDY →
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Full Campaign Film & Contact Sheet Lightbox */}
      <AnimatePresence>
        {isReelOpen && (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="ZYFROST Full Campaign Film & Archive"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeReel}
              className="absolute inset-0 bg-black/92 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-20 w-full max-w-[1060px] border border-white/20 bg-[#050608] p-4 sm:p-6"
            >
              <div className="mb-4 flex items-center justify-between border-b border-white/12 pb-3">
                <div>
                  <span className="font-tech text-[10px] tracking-[0.14em] text-[#b7d5ff]">
                    {BRAND.name} // CAMPAIGN FILM
                  </span>
                  <h2 className="font-display mt-0.5 text-xl font-medium uppercase text-white sm:text-2xl">
                    FULL VISUAL ARCHIVE
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !reelMuted;
                      setReelMuted(next);
                      if (reelVideoRef.current) {
                        reelVideoRef.current.muted = next;
                        if (!next) reelVideoRef.current.play().catch(() => {});
                      }
                    }}
                    className="font-tech cursor-pointer border border-white/24 px-3 py-1.5 text-[10px] tracking-[0.14em] text-white/85 transition-colors hover:border-white hover:text-white"
                  >
                    AUDIO [ {reelMuted ? "OFF" : "ON"} ]
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      closeReel();
                    }}
                    className="font-tech cursor-pointer border border-white/24 px-3 py-1.5 text-[10px] tracking-[0.14em] text-white/85 transition-colors hover:border-white hover:bg-white hover:text-[#050505]"
                  >
                    CLOSE [ ESC ]
                  </button>
                </div>
              </div>

              {/* Widescreen Lossless Upright Campaign Film */}
              <div className="relative aspect-video w-full overflow-hidden border border-white/12 bg-black">
                <img
                  src="/media/zyfrost-pendant.webp"
                  alt="ZYFROST campaign film preview"
                  className={`pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${
                    reelVideoReady ? "opacity-0" : "opacity-100"
                  }`}
                />
                <video
                  ref={reelVideoRef}
                  src="/media/zyfrost-hero.mp4"
                  autoPlay
                  loop
                  muted={reelMuted}
                  playsInline
                  onLoadedData={() => setReelVideoReady(true)}
                  onPlaying={() => setReelVideoReady(true)}
                  className={`absolute left-1/2 top-1/2 h-[177.7778%] w-[56.25%] -translate-x-1/2 -translate-y-1/2 rotate-90 object-cover transition-opacity duration-500 ${
                    reelVideoReady ? "opacity-100" : "opacity-0"
                  }`}
                />
              </div>

              {/* Clickable Contact Sheet Strip */}
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {ARCHIVE_PIECES.map((piece) => (
                  <button
                    key={piece.id}
                    type="button"
                    onClick={() => {
                      closeReel();
                      inspectPiece(piece, 0);
                    }}
                    className="group flex items-center gap-3 border border-white/12 bg-[#07080b] p-2.5 text-left transition-colors hover:border-white/50"
                  >
                    <img
                      src={piece.poster || piece.src}
                      alt={piece.shortTitle}
                      className="h-10 w-10 shrink-0 object-contain"
                    />
                    <div className="min-w-0">
                      <span className="font-tech block text-[9px] text-[#b7d5ff]">
                        {piece.index} // {piece.edition}
                      </span>
                      <span className="font-tech block truncate text-[10px] text-white/85 group-hover:text-white">
                        {piece.shortTitle}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
