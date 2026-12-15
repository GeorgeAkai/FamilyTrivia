"use client";

import { useEffect } from "react";
import { primeAudio } from "@/lib/sound";

/**
 * Registers /sw.js in production (installable + offline) and unlocks audio on
 * the first touch/click so sound effects are decoded and ready right away.
 */
export function ServiceWorker() {
  useEffect(() => {
    const unlock = () => primeAudio();
    window.addEventListener("pointerdown", unlock, { once: true, capture: true });
    window.addEventListener("keydown", unlock, { once: true, capture: true });

    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
    }
    return () => {
      window.removeEventListener("pointerdown", unlock, { capture: true });
      window.removeEventListener("keydown", unlock, { capture: true });
    };
  }, []);
  return null;
}
