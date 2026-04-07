"use client";

import { useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { useSessionState } from "@/hooks/useSessionState";
import { useCursorHide } from "@/hooks/useCursorHide";
import TerminalPhase from "./TerminalPhase";
import ImageSequence from "./ImageSequence";
import Epilogue from "./Epilogue";
import { BOOT_LINES, CLOSE_LINES } from "@/lib/terminal-messages";
import { BOOT_END_PAUSE, CLOSE_END_PAUSE } from "@/lib/constants";

export default function Session() {
  const {
    phase,
    images,
    currentImageIndex,
    setImages,
    startImagery,
    nextImage,
    startEpilogue,
    restart,
  } = useSessionState();

  // Hide cursor during imagery
  useCursorHide(phase === "imagery");

  // Prevent scroll/touch default on mobile
  useEffect(() => {
    const prevent = (e: TouchEvent) => {
      if (phase === "imagery") {
        e.preventDefault();
      }
    };
    document.addEventListener("touchmove", prevent, { passive: false });
    return () => document.removeEventListener("touchmove", prevent);
  }, [phase]);

  // Fetch session on load
  useEffect(() => {
    if (phase !== "loading") return;

    let cancelled = false;

    async function fetchSession() {
      try {
        const res = await fetch("/api/session");
        if (!res.ok) throw new Error("Failed to fetch session");
        const data = await res.json();
        if (!cancelled) {
          setImages(data);
        }
      } catch (err) {
        console.error("Session fetch error:", err);
        // Retry after delay
        setTimeout(() => {
          if (!cancelled) fetchSession();
        }, 3000);
      }
    }

    fetchSession();
    return () => {
      cancelled = true;
    };
  }, [phase, setImages]);

  return (
    <div className="fixed inset-0 bg-black">
      <AnimatePresence mode="wait">
        {phase === "loading" && (
          <div
            key="loading"
            className="fixed inset-0 bg-black flex items-center justify-center"
          >
            <div className="font-mono text-xs text-foreground opacity-30 animate-pulse">
              ...
            </div>
          </div>
        )}

        {phase === "boot" && (
          <TerminalPhase key="boot" lines={BOOT_LINES} pauseDuration={BOOT_END_PAUSE} onComplete={startImagery} />
        )}

        {phase === "imagery" && (
          <ImageSequence
            key="imagery"
            images={images}
            currentIndex={currentImageIndex}
            onImageComplete={nextImage}
          />
        )}

        {phase === "closing" && (
          <TerminalPhase key="closing" lines={CLOSE_LINES} pauseDuration={CLOSE_END_PAUSE} fadeIn onComplete={startEpilogue} />
        )}

        {phase === "epilogue" && (
          <Epilogue
            key="epilogue"
            imageCount={images.length}
            onRestart={restart}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
