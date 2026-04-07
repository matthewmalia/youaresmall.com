"use client";

import { motion } from "framer-motion";
import { useState } from "react";

interface EpilogueProps {
  imageCount: number;
  onRestart: () => void;
}

export default function Epilogue({ imageCount, onRestart }: EpilogueProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: do nothing
    }
  };

  return (
    <motion.div
      className="fixed inset-0 bg-black flex items-center justify-center p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 2 }}
    >
      <div className="max-w-lg w-full font-mono text-sm leading-7 text-foreground">
        <div className="mb-8 opacity-60">
          <p>&gt; session complete.</p>
          <p>&gt; {imageCount} frames observed.</p>
        </div>

        <div className="mb-8">
          <p className="mb-4 opacity-80">
            you looked at a small fraction of what has been seen.
            <br />
            what has been seen is a small fraction of what exists.
          </p>
          <p className="opacity-40 text-xs">every session is unique.</p>
        </div>

        <div className="flex gap-6 text-xs">
          <button
            onClick={handleShare}
            className="opacity-50 hover:opacity-100 transition-opacity underline underline-offset-4"
          >
            {copied ? "copied" : "share"}
          </button>
          <button
            onClick={onRestart}
            className="opacity-50 hover:opacity-100 transition-opacity underline underline-offset-4"
          >
            start new session
          </button>
        </div>
      </div>
    </motion.div>
  );
}
