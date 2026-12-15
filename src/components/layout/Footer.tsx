"use client";

import React, { useState } from "react";
import { ARCHIVE_PIECES, BRAND } from "@/data/zyfrost";
import { useSmoothScroll } from "@/components/core/SmoothScrollProvider";
import { useSelection } from "@/hooks/useSelectionStore";
import { ScrambleText } from "@/components/core/ScrambleText";
import { ArrowRightIcon } from "@/components/core/WireframeIcons";

export function Footer() {
  const { scrollTo } = useSmoothScroll();
  const { inspectPiece, openDrawer, openReel } = useSelection();

  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [status, setStatus] = useState<"idle" | "error" | "success">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus("error");
      setErrorMsg("ENTER A VALID E-MAIL ADDRESS.");
      return;
    }
    if (!agreed) {
      setStatus("error");
      setErrorMsg("CONFIRM UPDATE CONSENT TO REGISTER.");
      return;
    }
    setErrorMsg("");
    setStatus("success");
    setEmail("");
  };

  return (
    <footer className="relative z-10 border-t border-white/14 bg-[#050505]/86 backdrop-blur-sm">
      <div className="mx-auto max-w-[1840px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        {/* Main 5-Column Editorial Footer Grid */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-12 lg:gap-8">
          {/* Col 1: Distressed ZYFROST Brand Logo */}
          <div className="col-span-2 lg:col-span-3">
            <button
              type="button"
              onClick={() => scrollTo(0)}
              aria-label="Scroll back to top"
              className="group inline-block text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-white"
            >
              <img
                src="/media/zyfrost-logo-nav.png"
                alt="ZYFROST"
                width={150}
                height={66}
                className="h-11 w-auto object-contain opacity-90 transition-opacity group-hover:opacity-100 lg:h-12"
              />
            </button>
            <p className="font-tech mt-4 max-w-[230px] text-[10px] leading-[1.55] tracking-[0.12em] text-white/45">
              {BRAND.tagline} // {BRAND.established}
              <br />
              {BRAND.division} — {BRAND.location}
            </p>
          </div>

          {/* Col 2: EXPLORE */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="font-tech mb-4 text-[11px] tracking-[0.14em] text-white">
              ARCHIVE
            </h3>
            <ul className="space-y-2.5">
              {[
                { label: "OVERVIEW", href: "#hero" },
                { label: "DETAILS", href: "#details" },
                { label: "COLLECTIONS", href: "#collections" },
                { label: "CRAFT", href: "#craft" },
              ].map((link) => (
                <li key={link.href}>
                  <button
                    type="button"
                    onClick={() => scrollTo(link.href, -48)}
                    className="font-tech text-[11px] tracking-[0.12em] text-white/55 transition-colors hover:text-white"
                  >
                    <ScrambleText
                      text={link.label}
                      triggerOnView={false}
                      triggerOnHover
                      duration={280}
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: STUDIES */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="font-tech mb-4 text-[11px] tracking-[0.14em] text-white">
              STUDIES
            </h3>
            <ul className="space-y-2.5">
              {ARCHIVE_PIECES.map((piece) => (
                <li key={piece.id}>
                  <button
                    type="button"
                    onClick={() => inspectPiece(piece, 0)}
                    className="font-tech text-left text-[11px] tracking-[0.12em] text-white/55 transition-colors hover:text-white"
                  >
                    <ScrambleText
                      text={piece.shortTitle}
                      triggerOnView={false}
                      triggerOnHover
                      duration={280}
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: CONNECT */}
          <div className="col-span-2 sm:col-span-1 lg:col-span-2">
            <h3 className="font-tech mb-4 text-[11px] tracking-[0.14em] text-white">
              CONNECT
            </h3>
            <ul className="space-y-2.5">
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo("#faq", -48)}
                  className="font-tech text-[11px] tracking-[0.12em] text-white/55 transition-colors hover:text-white"
                >
                  NEED TO KNOW
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openReel}
                  className="font-tech text-[11px] tracking-[0.12em] text-white/55 transition-colors hover:text-white"
                >
                  CAMPAIGN FILM
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openDrawer}
                  className="font-tech text-[11px] tracking-[0.12em] text-white/55 transition-colors hover:text-white"
                >
                  SELECTION DRAWER
                </button>
              </li>
              <li>
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-tech inline-block text-[11px] tracking-[0.12em] text-white/55 transition-colors hover:text-[#b7d5ff]"
                >
                  {BRAND.handle}
                </a>
              </li>
            </ul>
          </div>

          {/* Col 5: STAY AHEAD OF THE DROP (Exact Artefakt Footer Form) */}
          <div className="col-span-2 sm:col-span-1 lg:col-span-3">
            <h3 className="font-tech mb-4 text-[11px] tracking-[0.14em] text-white">
              STAY AHEAD OF THE DROP.
            </h3>

            <form onSubmit={handleSubmit} noValidate className="space-y-3">
              <div className="flex items-stretch border border-white/24 bg-[#050505] transition-colors focus-within:border-white/75">
                <label htmlFor="zy-drop-email" className="sr-only">
                  Your e-mail address
                </label>
                <input
                  id="zy-drop-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status !== "idle") setStatus("idle");
                  }}
                  placeholder="YOUR E-MAIL"
                  autoComplete="email"
                  className="font-tech min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-[11px] tracking-[0.12em] text-white placeholder:text-white/40 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Register for drop alerts"
                  className="flex items-center justify-center border-l border-white/16 px-3.5 text-white/75 transition-colors hover:bg-white hover:text-[#050505]"
                >
                  <ArrowRightIcon className="h-2.5 w-3.5" />
                </button>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 select-none">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => {
                    setAgreed(e.target.checked);
                    if (status === "error") setStatus("idle");
                  }}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center border transition-colors ${
                    agreed
                      ? "border-white bg-white text-[#050505]"
                      : "border-white/35 bg-transparent"
                  }`}
                >
                  {agreed && <span className="h-1.5 w-1.5 bg-[#050505]" />}
                </span>
                <span className="font-tech text-[10px] tracking-[0.12em] text-white/55">
                  I AGREE TO RECEIVE UPDATES.
                </span>
              </label>

              {status === "error" && (
                <p role="alert" className="font-tech text-[10px] tracking-[0.12em] text-red-400">
                  {errorMsg}
                </p>
              )}

              {status === "success" && (
                <p
                  role="status"
                  className="font-tech text-[10px] tracking-[0.12em] text-[#b7d5ff]"
                >
                  <ScrambleText
                    text="REGISTERED // DROP NOTIFICATIONS ACTIVE."
                    triggerOnView={false}
                    duration={480}
                  />
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Copyright & Social Micro-Bar */}
        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <p className="font-tech text-[10px] tracking-[0.14em] text-white/38">
            © {new Date().getFullYear()} ZYFROST.DXB — FROZEN DIVISION. ALL RIGHTS RESERVED.
          </p>

          <div className="flex flex-wrap items-center gap-3 text-[10px] tracking-[0.14em] text-white/52">
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-tech transition-colors hover:text-white"
            >
              INSTAGRAM
            </a>
            <span className="text-white/20">/</span>
            <button
              type="button"
              onClick={openReel}
              className="font-tech transition-colors hover:text-white"
            >
              ARCHIVE FILM
            </button>
            <span className="text-white/20">/</span>
            <span className="font-tech text-white/40">{BRAND.location}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
