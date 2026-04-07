"use client";

import { useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SessionImage } from "@/lib/types";
import { BLACK_GAP_DURATION } from "@/lib/constants";
import { useImagePreloader } from "@/hooks/useImagePreloader";
import ImageStage from "./ImageStage";

interface ImageSequenceProps {
  images: SessionImage[];
  currentIndex: number;
  onImageComplete: () => void;
}

export default function ImageSequence({
  images,
  currentIndex,
  onImageComplete,
}: ImageSequenceProps) {
  const [inGap, setInGap] = useState(false);

  useImagePreloader(images, currentIndex);

  const handleImageComplete = useCallback(() => {
    setInGap(true);
    setTimeout(() => {
      setInGap(false);
      onImageComplete();
    }, BLACK_GAP_DURATION);
  }, [onImageComplete]);

  const currentImage = images[currentIndex];
  if (!currentImage) return null;

  return (
    <div className="fixed inset-0 bg-black">
      <AnimatePresence mode="wait">
        {!inGap && (
          <motion.div
            key={currentImage.nasa_id + currentIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <ImageStage
              image={currentImage}
              onComplete={handleImageComplete}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
