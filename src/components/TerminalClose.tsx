"use client";

import { motion } from "framer-motion";
import Typewriter from "./Typewriter";
import { CLOSE_LINES } from "@/lib/terminal-messages";
import { CLOSE_END_PAUSE } from "@/lib/constants";
import { useState } from "react";

interface TerminalCloseProps {
  onComplete: () => void;
}

export default function TerminalClose({ onComplete }: TerminalCloseProps) {
  const [fadingOut, setFadingOut] = useState(false);

  const handleTypewriterComplete = () => {
    setTimeout(() => {
      setFadingOut(true);
    }, CLOSE_END_PAUSE);
  };

  return (
    <motion.div
      className="fixed inset-0 bg-black flex items-center justify-center p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: fadingOut ? 0 : 1 }}
      transition={{ duration: 1.5 }}
      onAnimationComplete={() => {
        if (fadingOut) onComplete();
      }}
    >
      <div className="max-w-lg w-full">
        <Typewriter lines={CLOSE_LINES} onComplete={handleTypewriterComplete} />
      </div>
    </motion.div>
  );
}
