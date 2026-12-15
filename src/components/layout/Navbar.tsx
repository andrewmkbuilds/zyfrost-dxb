"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ARCHIVE_PIECES, BRAND, NAV_LINKS } from "@/data/zyfrost";
import { useSelection } from "@/hooks/useSelectionStore";
import { useSmoothScroll } from "@/components/core/SmoothScrollProvider";
import { ScrambleText } from "@/components/core/ScrambleText";
import { GlobalAudioControl } from "@/components/core/GlobalAudioControl";
import { ArrowRightIcon, CaretDownIcon } from "@/components/core/WireframeIcons";

export function Navbar() {
  const { selectedIds, openDrawer, inspectPiece, isDrawerOpen, inspectedPiece, isReelOpen } =
    useSelection();
  const { scrollTo, stop, start } = useSmoothScroll();
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen || isDrawerOpen || inspectedPiece || isReelOpen) {
      stop();
      document.body.style.overflow = "hidden";
    } else {
      start();
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen, isDrawerOpen, inspectedPiece, isReelOpen, stop, start]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const handleNavClick = (href: string) => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    scrollTo(href, -48);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
          scrolled
            ? "border-b border-white/10 bg-[#050505]/88 backdrop-blur-md"
            : "border-b border-transparent bg-gradient-to-b from-[#050505]/95 via-[#050505]/72 to-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1680px] items-center justify-between px-5 sm:px-7 lg:h-[72px] lg:px-9">
          {/* Left: Distressed ZYFROST Brand Mark */}
          <button
            type="button"
            onClick={() => scrollTo(0)}
            aria-label="ZYFROST — Back to top"
            className="group relative flex items-center py-1 focus-visible:outline focus-visible:outline-1 focus-visible:outline-white"
          >
            <img
              src="/media/zyfrost-logo-nav.png"
              alt="ZYFROST"
              width={116}
              height={51}
              className="h-7 w-auto object-contain opacity-95 transition-opacity duration-200 group-hover:opacity-100 sm:h-8 lg:h-9"
            />
          </button>

          {/* Center: Desktop Uppercase Monospace Navigation */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-8 lg:flex xl:gap-11"
          >
            {NAV_LINKS.map((item) =>
              "hasDropdown" in item && item.hasDropdown ? (
                <div key={item.label} ref={dropdownRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={dropdownOpen}
                    onClick={() => setDropdownOpen((v) => !v)}
                    onMouseEnter={() => setDropdownOpen(true)}
                    className="font-tech flex items-center gap-2 py-2 text-[12px] tracking-[0.14em] text-white/80 transition-colors hover:text-white"
                  >
                    <ScrambleText
                      text={item.label}
                      triggerOnView={false}
                      triggerOnHover
                      duration={320}
                    />
                    <CaretDownIcon
                      className={`h-2 w-2 transition-transform duration-200 ${
                        dropdownOpen ? "rotate-180 text-white" : "text-white/60"
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {dropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                        onMouseLeave={() => setDropdownOpen(false)}
                        className="absolute left-1/2 top-full z-[65] mt-2 w-72 -translate-x-1/2 border border-white/24 bg-[#06070a] p-2 shadow-[0_24px_70px_rgba(0,0,0,0.96)]"
                      >
                        <div className="mb-1 flex items-center justify-between border-b border-white/10 px-2.5 py-1.5 text-[10px] tracking-[0.14em] text-white/45">
                          <span>VISUAL ARCHIVE</span>
                          <span>04 STUDIES</span>
                        </div>
                        {ARCHIVE_PIECES.map((piece) => (
                          <button
                            key={piece.id}
                            type="button"
                            onClick={() => {
                              setDropdownOpen(false);
                              inspectPiece(piece, 0);
                            }}
                            className="group flex w-full items-center justify-between px-2.5 py-2.5 text-left transition-colors hover:bg-white/[0.06]"
                          >
                            <div>
                              <div className="flex items-center gap-2 text-[11px] tracking-[0.12em] text-white/90 group-hover:text-white">
                                <span className="text-white/40">{piece.index}</span>
                                <span>{piece.shortTitle}</span>
                              </div>
                              <div className="mt-0.5 pl-6 text-[10px] tracking-[0.1em] text-white/45">
                                {piece.edition}
                              </div>
                            </div>
                            <ArrowRightIcon className="h-2.5 w-3 text-white/35 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-white" />
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => handleNavClick("#collections")}
                          className="mt-1 flex w-full items-center justify-between border-t border-white/10 px-2.5 py-2 text-[10px] tracking-[0.14em] text-[#b7d5ff] transition-colors hover:bg-white/[0.05]"
                        >
                          <span>VIEW ALL STUDIES</span>
                          <ArrowRightIcon className="h-2.5 w-3" />
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item.href)}
                  className="font-tech py-2 text-[12px] tracking-[0.14em] text-white/80 transition-colors hover:text-white"
                >
                  <ScrambleText
                    text={item.label}
                    triggerOnView={false}
                    triggerOnHover
                    duration={320}
                  />
                </button>
              )
            )}
          </nav>

          {/* Right: Persistent Global Audio Control + Selection Drawer Trigger & Mobile Hamburger */}
          <div className="flex items-center gap-3 sm:gap-4">
            <GlobalAudioControl />

            <span aria-hidden="true" className="hidden h-4 w-px bg-white/14 sm:block" />

            <button
              type="button"
              onClick={openDrawer}
              data-cursor-label="OPEN"
              className="font-tech flex items-center gap-1.5 py-1.5 text-[11px] tracking-[0.14em] text-white/82 transition-colors hover:text-white sm:text-[12px]"
            >
              <ScrambleText
                text="SELECTION"
                triggerOnView={false}
                triggerOnHover
                duration={300}
                className="hidden md:inline"
              />
              <span className="text-white/95">
                [{" "}
                <span className={selectedIds.length > 0 ? "text-[#b7d5ff]" : "text-white"}>
                  {selectedIds.length}
                </span>{" "}
                ]
              </span>
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="flex h-10 w-10 flex-col items-end justify-center gap-[5px] pl-2 lg:hidden"
            >
              <span
                className={`block h-[1.5px] bg-white transition-all duration-300 ${
                  mobileMenuOpen ? "w-6 translate-y-[6.5px] rotate-45" : "w-6"
                }`}
              />
              <span
                className={`block h-[1.5px] bg-white transition-all duration-300 ${
                  mobileMenuOpen ? "w-6 opacity-0" : "w-5"
                }`}
              />
              <span
                className={`block h-[1.5px] bg-white transition-all duration-300 ${
                  mobileMenuOpen ? "w-6 -translate-y-[6.5px] -rotate-45" : "w-6"
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Fullscreen Architectural Navigation Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#050505]/96 px-5 pb-8 pt-24 backdrop-blur-xl lg:hidden"
          >
            <div className="space-y-1 border-t border-white/12 pt-4">
              {[
                { index: "01", label: "OVERVIEW", href: "#hero" },
                { index: "02", label: "DETAILS MATTER", href: "#details" },
                { index: "03", label: "COLLECTIONS", href: "#collections" },
                { index: "04", label: "CRAFT ARCHITECTURE", href: "#craft" },
                { index: "05", label: "NEED TO KNOW", href: "#faq" },
              ].map((link, idx) => (
                <motion.button
                  key={link.href}
                  type="button"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * idx, duration: 0.35 }}
                  onClick={() => handleNavClick(link.href)}
                  className="flex w-full items-center justify-between border-b border-white/10 py-4 text-left"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-tech text-[11px] text-white/40">{link.index}</span>
                    <span className="font-display text-2xl font-medium uppercase text-white">
                      <ScrambleText text={link.label} duration={480} delay={idx * 55} />
                    </span>
                  </div>
                  <ArrowRightIcon className="h-3 w-3.5 text-white/45" />
                </motion.button>
              ))}
            </div>

            <div className="space-y-4 border-t border-white/12 pt-5">
              <div className="flex items-center justify-between text-[11px] tracking-[0.14em] text-white/55">
                <span>
                  {BRAND.division} // {BRAND.established}
                </span>
                <span>{BRAND.location}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openDrawer();
                  }}
                  className="zy-btn justify-center py-3 text-[11px]"
                >
                  <span>SELECTION [ {selectedIds.length} ]</span>
                </button>
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="zy-btn justify-center py-3 text-[11px]"
                >
                  <span>{BRAND.handle}</span>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
