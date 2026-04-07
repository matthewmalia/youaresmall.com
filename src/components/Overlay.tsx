"use client";

import { motion } from "framer-motion";
import { useTypewriter } from "@/hooks/useTypewriter";
import {
  OVERLAY_CHAR_INTERVAL,
  OVERLAY_HOLD_DURATION,
  OVERLAY_FADE_DURATION,
} from "@/lib/constants";
import { useState, useEffect } from "react";

interface OverlayProps {
  message: string;
}

export default function Overlay({ message }: OverlayProps) {
  const { visibleLines, isComplete } = useTypewriter({
    lines: [`> ${message}`],
    charInterval: OVERLAY_CHAR_INTERVAL,
  });
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    if (isComplete) {
      const timer = setTimeout(() => {
        setFadingOut(true);
      }, OVERLAY_HOLD_DURATION);
      return () => clearTimeout(timer);
    }
  }, [isComplete]);

  return (
    <motion.div
      className="fixed bottom-8 left-8 z-20 font-mono text-xs max-w-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: fadingOut ? 0 : 0.6 }}
      transition={{
        duration: fadingOut ? OVERLAY_FADE_DURATION / 1000 : 0.5,
      }}
    >
      {visibleLines.map((line, i) => (
        <div key={i} className="whitespace-pre text-foreground">
          {line}
        </div>
      ))}
    </motion.div>
  );
}
