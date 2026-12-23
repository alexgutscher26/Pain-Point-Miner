"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import {
  trackFunnelEvent,
  type FunnelEventName,
  type FunnelProperties,
} from "@/lib/analytics";

type TrackedLinkProps = ComponentProps<typeof Link> & {
  event: FunnelEventName;
  properties?: FunnelProperties;
};

export function TrackedLink({
  event,
  properties,
  onClick,
  ...props
}: TrackedLinkProps) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        trackFunnelEvent(event, properties);
        onClick?.(e);
      }}
    />
  );
}
