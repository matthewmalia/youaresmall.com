"use client";

import { useEffect } from "react";
import { SessionImage } from "@/lib/types";

export function useImagePreloader(
  images: SessionImage[],
  currentIndex: number
) {
  useEffect(() => {
    // Preload next image
    const nextIndex = currentIndex + 1;
    if (nextIndex < images.length) {
      const img = new Image();
      img.src = images[nextIndex].url;
    }

    // Also preload the one after that
    const afterNext = currentIndex + 2;
    if (afterNext < images.length) {
      const img = new Image();
      img.src = images[afterNext].url;
    }
  }, [images, currentIndex]);
}
