"use client";

import { useTypewriter } from "@/hooks/useTypewriter";
import { TYPEWRITER_CURSOR_BLINK } from "@/lib/constants";
import { useState, useEffect } from "react";

interface TypewriterProps {
  lines: string[];
  onComplete?: () => void;
  enabled?: boolean;
  className?: string;
}

export default function Typewriter({
  lines,
  onComplete,
  enabled = true,
  className = "",
}: TypewriterProps) {
  const { visibleLines, isComplete } = useTypewriter({
    lines,
    onComplete,
    enabled,
  });
  const [cursorVisible, setCursorVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setCursorVisible((v) => !v);
    }, TYPEWRITER_CURSOR_BLINK);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`font-mono text-sm leading-7 ${className}`}>
      {visibleLines.map((line, i) => (
        <div key={i} className="whitespace-pre">
          {line}
          {i === visibleLines.length - 1 && !isComplete && (
            <span
              className="inline-block w-[0.6em] h-[1.1em] align-text-bottom ml-[1px]"
              style={{
                backgroundColor: cursorVisible
                  ? "var(--foreground)"
                  : "transparent",
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}
