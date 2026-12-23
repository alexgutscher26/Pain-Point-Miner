"use client";

import { useEffect } from "react";
import { captureFirstTouchAttribution } from "@/lib/attribution";

/**
 * Stores the first UTM/referrer touch in a first-party cookie so signup can
 * persist attribution on the user record. Renders nothing.
 */
export function AttributionCapture() {
  useEffect(() => {
    captureFirstTouchAttribution();
  }, []);

  return null;
}
