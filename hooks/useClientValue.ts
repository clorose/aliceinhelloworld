"use client";

import { useSyncExternalStore } from "react";

// Hydration-safe client values: the server snapshot is used during SSR and
// hydration, the client snapshot right after — no setState-in-effect needed.

const noopSubscribe = () => () => {};

/** false during SSR/hydration, true once running on the client */
export function useMounted(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

/** true on macOS (for ⌘ vs Ctrl labels); assumes Mac during SSR */
export function useIsMac(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => /mac/i.test(navigator.platform),
    () => true,
  );
}

const subscribeMinute = (onChange: () => void) => {
  const id = setInterval(onChange, 1000);
  return () => clearInterval(id);
};
const getMinute = () => Math.floor(Date.now() / 60000);
const getServerMinute = () => null;

/** Current time truncated to the minute; null during SSR/hydration */
export function useMinuteClock(): Date | null {
  const minute = useSyncExternalStore(subscribeMinute, getMinute, getServerMinute);
  return minute === null ? null : new Date(minute * 60000);
}
