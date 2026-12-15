"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BRAND } from "@/data/zyfrost";
import { useSelection } from "@/hooks/useSelectionStore";
import { ArrowRightIcon } from "@/components/core/WireframeIcons";

export function SelectionDrawer() {
  const {
    isDrawerOpen,
    closeDrawer,
    selectedPieces,
    removeSelection,
    clearSelection,
    inspectPiece,
  } = useSelection();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isDrawerOpen) closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isDrawerOpen, closeDrawer]);

  const handleCopySummary = async () => {
    if (selectedPieces.length === 0) return;
    const summary = [
      "ZYFROST.DXB — ARCHIVE INQUIRY",
      ...selectedPieces.map((p) => `- [${p.edition}] ${p.title}`),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-[70] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Archive selection drawer"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeDrawer}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-[430px] flex-col justify-between border-l border-white/16 bg-[#06070a] p-5 sm:p-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/14 pb-4">
              <div>
                <span className="font-tech block text-[10px] tracking-[0.14em] text-white/45">
                  {BRAND.division}
                </span>
                <h2 className="font-tech mt-1 text-[14px] tracking-[0.14em] text-white">
                  SELECTION [ {selectedPieces.length} ]
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                className="font-tech border border-white/20 px-3 py-1.5 text-[10px] tracking-[0.14em] text-white/80 transition-colors hover:border-white hover:text-white"
              >
                CLOSE [ ESC ]
              </button>
            </div>

            {/* Body */}
            <div className="my-5 flex-1 overflow-y-auto pr-1">
              {selectedPieces.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center border border-dashed border-white/12 p-6 text-center">
                  <p className="font-tech text-[12px] tracking-[0.12em] text-white/75">
                    NO ARCHIVE STUDIES SELECTED.
                  </p>
                  <p className="font-tech mt-2 max-w-[260px] text-[10.5px] leading-[1.6] tracking-[0.1em] text-white/45">
                    USE THE [ + ] TRIGGER ON ANY COLLECTION CARD TO CURATE YOUR INQUIRY LIST.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-white/12 border border-white/12">
                  {selectedPieces.map((piece) => (
                    <li
                      key={piece.id}
                      className="flex items-center gap-4 bg-[#050505] p-3.5"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          closeDrawer();
                          inspectPiece(piece, 0);
                        }}
                        className="h-16 w-16 shrink-0 overflow-hidden border border-white/12 bg-black"
                      >
                        <img
                          src={piece.poster || piece.src}
                          alt={piece.title}
                          className="h-full w-full object-contain p-1"
                        />
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[10px] tracking-[0.12em] text-[#b7d5ff]">
                          <span>{piece.index}</span>
                          <span className="text-white/30">//</span>
                          <span>{piece.edition}</span>
                        </div>
                        <p className="font-tech mt-1 truncate text-[12px] tracking-[0.1em] text-white">
                          {piece.title}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeSelection(piece.id)}
                          className="font-tech mt-2 text-[10px] tracking-[0.12em] text-white/45 transition-colors hover:text-white"
                        >
                          REMOVE
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer Actions */}
            <div className="space-y-2.5 border-t border-white/14 pt-4">
              {selectedPieces.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="zy-btn justify-center py-2.5 text-[10.5px]"
                  >
                    <span>{copied ? "COPIED SUMMARY" : "COPY LIST"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={clearSelection}
                    className="zy-btn justify-center py-2.5 text-[10.5px] text-white/65"
                  >
                    <span>CLEAR ALL</span>
                  </button>
                </div>
              )}

              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="zy-btn zy-btn-invert w-full justify-between py-3.5 text-[11px]"
              >
                <span>INQUIRE VIA {BRAND.handle}</span>
                <ArrowRightIcon className="h-2.5 w-3.5" />
              </a>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
