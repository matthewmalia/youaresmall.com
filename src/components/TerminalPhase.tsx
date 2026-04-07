"use client";

import { motion } from "framer-motion";
import Typewriter from "./Typewriter";
import { useState } from "react";

interface TerminalPhaseProps {
  lines: string[];
  pauseDuration: number;
  fadeIn?: boolean;
  onComplete: () => void;
}

export default function TerminalPhase({
  lines,
  pauseDuration,
  fadeIn = false,
  onComplete,
}: TerminalPhaseProps) {
  const [fadingOut, setFadingOut] = useState(false);

  const handleTypewriterComplete = () => {
    setTimeout(() => {
      setFadingOut(true);
    }, pauseDuration);
  };

  return (
    <motion.div
      className="fixed inset-0 bg-black flex items-center justify-center p-8"
      initial={{ opacity: fadeIn ? 0 : 1 }}
      animate={{ opacity: fadingOut ? 0 : 1 }}
      transition={{ duration: 1.5 }}
      onAnimationComplete={() => {
        if (fadingOut) onComplete();
      }}
    >
      <div className="max-w-lg w-full">
        <Typewriter lines={lines} onComplete={handleTypewriterComplete} />
      </div>
    </motion.div>
  );
}
