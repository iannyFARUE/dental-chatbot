"use client";

import { useSyncExternalStore } from "react";
import { cn, formatRelativeTime } from "@/lib/utils";

interface RelativeTimeProps {
  iso: string;
  className?: string;
}

const REFRESH_INTERVAL_MS = 60_000;

/** React unsubscribes when the route is hidden, which clears the interval. */
function subscribe(onChange: () => void): () => void {
  const interval = setInterval(onChange, REFRESH_INTERVAL_MS);
  return () => clearInterval(interval);
}

export function RelativeTime({ iso, className }: RelativeTimeProps) {
  const label = useSyncExternalStore(
    subscribe,
    () => formatRelativeTime(iso),
    () => null,
  );

  return (
    <time dateTime={iso} className={cn("block h-4 text-xs whitespace-nowrap text-muted-foreground", className)}>
      {label}
    </time>
  );
}
