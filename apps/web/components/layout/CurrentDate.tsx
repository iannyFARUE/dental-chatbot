"use client";

import { useClientValue } from "@/hooks/use-client-value";

function formatToday(): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());
}

export function CurrentDate() {
  const today = useClientValue(formatToday);

  return <p className="h-4 truncate text-xs text-muted-foreground">{today}</p>;
}
