"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  TYPEWRITER_CHAR_INTERVAL,
  TYPEWRITER_LINE_PAUSE,
} from "@/lib/constants";

interface UseTypewriterOptions {
  lines: string[];
  charInterval?: number;
  linePause?: number;
  onComplete?: () => void;
  enabled?: boolean;
}

export function useTypewriter({
  lines,
  charInterval = TYPEWRITER_CHAR_INTERVAL,
  linePause = TYPEWRITER_LINE_PAUSE,
  onComplete,
  enabled = true,
}: UseTypewriterOptions) {
  const [state, setState] = useState({ lineIdx: 0, charIdx: 0 });
  const [isComplete, setIsComplete] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!enabled || isComplete) return;

    const { lineIdx, charIdx } = state;

    if (lineIdx >= lines.length) {
      setIsComplete(true);
      onCompleteRef.current?.();
      return;
    }

    const currentLine = lines[lineIdx];
    const atEndOfLine = charIdx >= currentLine.length;
    const delay = atEndOfLine ? linePause : charInterval;

    const timer = setTimeout(() => {
      if (atEndOfLine) {
        setState({ lineIdx: lineIdx + 1, charIdx: 0 });
      } else {
        setState({ lineIdx, charIdx: charIdx + 1 });
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [state, enabled, isComplete, lines, charInterval, linePause]);

  // Derive visible lines from state
  const visibleLines: string[] = [];
  for (let i = 0; i < Math.min(state.lineIdx, lines.length); i++) {
    visibleLines.push(lines[i]);
  }
  if (state.lineIdx < lines.length) {
    visibleLines.push(lines[state.lineIdx].slice(0, state.charIdx));
  }

  return { visibleLines, isComplete };
}
