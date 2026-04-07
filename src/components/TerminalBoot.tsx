"use client";

import { motion } from "framer-motion";
import Typewriter from "./Typewriter";
import { BOOT_LINES } from "@/lib/terminal-messages";
import { BOOT_END_PAUSE } from "@/lib/constants";
import { useState } from "react";

interface TerminalBootProps {
  onComplete: () => void;
}

export default function TerminalBoot({ onComplete }: TerminalBootProps) {
  const [fadingOut, setFadingOut] = useState(false);

  const handleTypewriterComplete = () => {
    setTimeout(() => {
      setFadingOut(true);
    }, BOOT_END_PAUSE);
  };

  return (
    <motion.div
      className="fixed inset-0 bg-black flex items-center justify-center p-8"
      initial={{ opacity: 1 }}
      animate={{ opacity: fadingOut ? 0 : 1 }}
      transition={{ duration: 1.5 }}
      onAnimationComplete={() => {
        if (fadingOut) onComplete();
      }}
    >
      <div className="max-w-lg w-full">
        <Typewriter lines={BOOT_LINES} onComplete={handleTypewriterComplete} />
      </div>
    </motion.div>
  );
}
