"use client";

import { useState, useCallback } from "react";
import { SessionPhase, SessionImage } from "@/lib/types";

interface SessionState {
  phase: SessionPhase;
  images: SessionImage[];
  currentImageIndex: number;
}

export function useSessionState() {
  const [state, setState] = useState<SessionState>({
    phase: "loading",
    images: [],
    currentImageIndex: 0,
  });

  const setImages = useCallback((images: SessionImage[]) => {
    setState((s) => ({ ...s, images, phase: "boot" }));
  }, []);

  const startImagery = useCallback(() => {
    setState((s) => ({ ...s, phase: "imagery", currentImageIndex: 0 }));
  }, []);

  const nextImage = useCallback(() => {
    setState((s) => {
      const nextIndex = s.currentImageIndex + 1;
      if (nextIndex >= s.images.length) {
        return { ...s, phase: "closing" };
      }
      return { ...s, currentImageIndex: nextIndex };
    });
  }, []);

  const startClosing = useCallback(() => {
    setState((s) => ({ ...s, phase: "closing" }));
  }, []);

  const startEpilogue = useCallback(() => {
    setState((s) => ({ ...s, phase: "epilogue" }));
  }, []);

  const restart = useCallback(() => {
    setState({
      phase: "loading",
      images: [],
      currentImageIndex: 0,
    });
  }, []);

  return {
    ...state,
    setImages,
    startImagery,
    nextImage,
    startClosing,
    startEpilogue,
    restart,
  };
}
