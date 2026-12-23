"use client";

import { useEffect } from "react";
import {
  trackFunnelEvent,
  type FunnelEventName,
  type FunnelProperties,
} from "@/lib/analytics";

export function FunnelPageView({
  event,
  properties,
}: {
  event: FunnelEventName;
  properties?: FunnelProperties;
}) {
  useEffect(() => {
    trackFunnelEvent(event, properties);
  }, [event, properties]);

  return null;
}
