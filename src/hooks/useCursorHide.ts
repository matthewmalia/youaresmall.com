"use client";

import { useEffect } from "react";

export function useCursorHide(hidden: boolean) {
  useEffect(() => {
    if (hidden) {
      document.body.classList.add("cursor-hidden");
    } else {
      document.body.classList.remove("cursor-hidden");
    }
    return () => {
      document.body.classList.remove("cursor-hidden");
    };
  }, [hidden]);
}
