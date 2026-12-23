"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Read the `next` query parameter after hydration without triggering
 * hydration mismatches or requiring a Suspense boundary.
 */
export function useNextParam(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get("next"),
    () => null,
  );
}
