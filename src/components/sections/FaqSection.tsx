"use client";

import React, { useState } from "react";
import { FAQ_ITEMS } from "@/data/zyfrost";
import { ScrambleText } from "@/components/core/ScrambleText";

export function FaqSection() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <section
      id="faq"
      className="relative z-10 overflow-x-clip border-t border-white/10 px-5 pt-16 sm:px-7 sm:pt-20 lg:px-9 lg:pt-24"
    >
      <div className="mx-auto max-w-[1680px]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: NEED TO KNOW Headline + Returning Lower-Cropped Chrome Centerpiece */}
          <div className="relative flex flex-col justify-between lg:col-span-5">
            <h2
              aria-label="NEED TO KNOW."
              className="font-display text-[clamp(2.5rem,4.6vw,4.35rem)] font-medium uppercase text-white"
            >
              <ScrambleText text="NEED" duration={520} />
              <br />
              <ScrambleText text="TO KNOW." duration={620} delay={110} />
            </h2>

            {/* Returning Dramatic Chrome ZYFROST Pendant Cropped Along Bottom Edge (Artefakt Signature) */}
            <div className="relative mt-8 hidden overflow-hidden mix-blend-screen lg:block lg:h-[380px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-14 left-1/2 h-[340px] w-[380px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(148,188,255,0.16),transparent_70%)] blur-2xl"
              />
              <img
                src="/media/zyfrost-pendant.webp"
                alt="ZYFROST orbital pendant returning silhouette"
                loading="lazy"
                className="zy-media-mask absolute -bottom-16 left-0 w-[108%] max-w-[540px] object-contain opacity-95 transition-transform duration-700"
                style={{
                  transform:
                    hoveredIdx !== null ? "scale(1.04) translateY(-6px)" : "scale(1)",
                }}
              />
            </div>
          </div>

          {/* Right Column: Desktop 2-Column Editorial Table / Mobile Numbered Cards */}
          <div className="pb-16 lg:col-span-7 lg:pb-24">
            <ol className="divide-y divide-white/14 border-y border-white/14 lg:border-t-0">
              {FAQ_ITEMS.map((item, idx) => {
                const isHovered = hoveredIdx === idx;
                return (
                  <li
                    key={item.id}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className={`group grid grid-cols-1 gap-3 border-x border-white/14 bg-[#050505]/70 px-4 py-6 transition-colors duration-300 sm:px-5 lg:grid-cols-12 lg:gap-8 lg:border-x-0 lg:bg-transparent lg:px-2 lg:py-8 ${
                      isHovered ? "lg:bg-white/[0.025]" : ""
                    }`}
                  >
                    {/* Index + Question */}
                    <div className="lg:col-span-5">
                      <span
                        className={`font-tech mb-2 block text-[10px] tracking-[0.14em] transition-colors ${
                          isHovered ? "text-[#b7d5ff]" : "text-white/36"
                        }`}
                      >
                        {item.index}
                      </span>
                      <h3
                        aria-label={item.question}
                        className="font-tech text-[12.5px] leading-[1.45] tracking-[0.11em] text-white sm:text-[13px]"
                      >
                        <ScrambleText
                          text={item.question}
                          triggerOnHover
                          duration={480}
                          delay={idx * 65}
                        />
                      </h3>
                    </div>

                    {/* Answer */}
                    <div className="lg:col-span-7 lg:pt-5">
                      <p className="font-tech text-[11px] leading-[1.65] tracking-[0.09em] text-white/58 sm:text-[11.5px]">
                        <ScrambleText
                          text={item.answer}
                          duration={680}
                          delay={idx * 75 + 90}
                        />
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
