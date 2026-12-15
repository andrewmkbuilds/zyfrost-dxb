"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSelection } from "@/hooks/useSelectionStore";

/**
 * Fixed, intentional global audio control mounted inside the persistent top navigation bar.
 * Plays the client's original campaign soundtrack (/media/zyfrost-hero.mp4 audio track),
 * remains visible throughout the entire scroll experience, and never overlaps content.
 */
export function GlobalAudioControl() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { isReelOpen } = useSelection();
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (isReelOpen && playing && audioRef.current) {
      audioRef.current.pause();
      setPlaying(false);
    }
  }, [isReelOpen, playing]);

  const toggleAudio = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      try {
        el.volume = 0.72;
        await el.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src="/media/zyfrost-hero.mp4"
        loop
        preload="none"
        aria-hidden="true"
      />

      <button
        type="button"
        onClick={toggleAudio}
        aria-pressed={playing}
        aria-label={playing ? "Mute campaign audio" : "Play campaign audio"}
        className="group flex h-8 items-center gap-2 border border-white/14 bg-[#07080b]/85 px-2.5 transition-colors duration-200 hover:border-white/50 focus:outline-none focus-visible:border-white/80 sm:px-3"
      >
        {/* Minimal 3-bar chrome equalizer */}
        <span aria-hidden="true" className="flex h-2.5 items-end gap-[2px]">
          <span
            className={`block w-[1.5px] transition-all duration-300 ${
              playing
                ? "h-2.5 animate-pulse bg-[#b7d5ff]"
                : "h-1 bg-white/40 group-hover:bg-white/75"
            }`}
          />
          <span
            className={`block w-[1.5px] transition-all duration-300 ${
              playing
                ? "h-1.5 animate-pulse bg-white [animation-delay:150ms]"
                : "h-1.5 bg-white/40 group-hover:bg-white/75"
            }`}
          />
          <span
            className={`block w-[1.5px] transition-all duration-300 ${
              playing
                ? "h-2 animate-pulse bg-[#b7d5ff] [animation-delay:300ms]"
                : "h-1 bg-white/40 group-hover:bg-white/75"
            }`}
          />
        </span>

        <span className="font-tech hidden text-[10.5px] tracking-[0.14em] text-white/70 transition-colors group-hover:text-white sm:inline">
          AUDIO [{" "}
          <span className={playing ? "text-[#b7d5ff]" : "text-white/55"}>
            {playing ? "ON" : "OFF"}
          </span>{" "}
          ]
        </span>
      </button>
    </>
  );
}
