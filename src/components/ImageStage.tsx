"use client";

import { useState, useEffect, useCallback } from "react";
import { ImageLifecyclePhase, SessionImage } from "@/lib/types";
import {
  FADE_IN_DURATION,
  STILL_DURATION,
  MOTION_DURATION,
  FADE_OUT_DURATION,
} from "@/lib/constants";
import CinematicImage from "./CinematicImage";
import Overlay from "./Overlay";

interface ImageStageProps {
  image: SessionImage;
  onComplete: () => void;
  onSkip?: () => void;
}

export default function ImageStage({ image, onComplete }: ImageStageProps) {
  const [phase, setPhase] = useState<ImageLifecyclePhase>("fade-in");

  const advancePhase = useCallback(() => {
    setPhase((current) => {
      switch (current) {
        case "fade-in":
          return "still";
        case "still":
          return "motion";
        case "motion":
          return "fade-out";
        case "fade-out":
          return "fade-out"; // terminal state
      }
    });
  }, []);

  // Skip handler — jump to fade-out
  const handleSkip = useCallback(() => {
    if (phase !== "fade-out") {
      setPhase("fade-out");
    }
  }, [phase]);

  // Auto-advance through phases
  useEffect(() => {
    const durations: Record<ImageLifecyclePhase, number> = {
      "fade-in": FADE_IN_DURATION,
      still: STILL_DURATION,
      motion: MOTION_DURATION,
      "fade-out": FADE_OUT_DURATION,
    };

    const duration = durations[phase];
    const timer = setTimeout(() => {
      if (phase === "fade-out") {
        onComplete();
      } else {
        advancePhase();
      }
    }, duration);

    return () => clearTimeout(timer);
  }, [phase, advancePhase, onComplete]);

  // Expose skip via keyboard (handled by parent)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") {
        e.preventDefault();
        handleSkip();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleSkip]);

  // Touch to advance
  useEffect(() => {
    const handler = () => handleSkip();
    window.addEventListener("touchstart", handler, { passive: true });
    return () => window.removeEventListener("touchstart", handler);
  }, [handleSkip]);

  return (
    <div className="fixed inset-0">
      <CinematicImage
        src={image.url}
        alt={image.title}
        phase={phase}
        motionPreset={image.motionPreset}
      />
      {image.overlay && (phase === "still" || phase === "motion") && (
        <Overlay message={image.overlay} />
      )}
    </div>
  );
}
