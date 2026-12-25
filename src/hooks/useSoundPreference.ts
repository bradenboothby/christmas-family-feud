"use client";

import { useCallback, useSyncExternalStore } from "react";
import { loadSoundEnabled, saveSoundEnabled } from "@/lib/storage";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Sound on/off, persisted in localStorage and shared by every component that reads it. */
export function useSoundPreference() {
  const enabled = useSyncExternalStore(subscribe, loadSoundEnabled, () => true);

  const toggle = useCallback(() => {
    saveSoundEnabled(!loadSoundEnabled());
    listeners.forEach((listener) => listener());
  }, []);

  return { enabled, toggle };
}
