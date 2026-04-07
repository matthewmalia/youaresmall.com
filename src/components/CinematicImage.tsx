"use client";

import { motion } from "framer-motion";
import { ImageLifecyclePhase, MotionPresetName } from "@/lib/types";
import { getMotionConfig } from "@/lib/motion-presets";
import {
  FADE_IN_DURATION,
  FADE_OUT_DURATION,
  IMAGE_PRE_SCALE,
} from "@/lib/constants";

interface CinematicImageProps {
  src: string;
  alt: string;
  phase: ImageLifecyclePhase;
  motionPreset: MotionPresetName;
}

export default function CinematicImage({
  src,
  alt,
  phase,
  motionPreset,
}: CinematicImageProps) {
  const motionConfig = getMotionConfig(motionPreset);

  const isVisible = phase !== "fade-out";
  const isMotion = phase === "motion";

  return (
    <div className="fixed inset-0 overflow-hidden bg-black">
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: isVisible ? 1 : 0 }}
        transition={{
          duration:
            phase === "fade-in"
              ? FADE_IN_DURATION / 1000
              : FADE_OUT_DURATION / 1000,
          ease: "easeInOut",
        }}
      >
        <motion.img
          src={src}
          alt={alt}
          className="min-w-full min-h-full object-cover"
          initial={{
            scale: IMAGE_PRE_SCALE,
            x: "0%",
            y: "0%",
          }}
          animate={
            isMotion
              ? motionConfig.animate
              : {
                  scale: IMAGE_PRE_SCALE,
                  x: "0%",
                  y: "0%",
                }
          }
          transition={isMotion ? motionConfig.transition : { duration: 0.5 }}
          draggable={false}
        />
      </motion.div>
    </div>
  );
}
