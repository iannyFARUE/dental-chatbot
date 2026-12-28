export { cn } from "cn"

const numberFormatter = new Intl.NumberFormat("en-US");

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

const relativeTimeFormatter = new Intl.RelativeTimeFormat("en-US", { style: "short" });

/** "2 min ago", "1 hr ago", "3 days ago". */
export function formatRelativeTime(iso: string, now: number = Date.now()): string {
  const minutes = Math.floor((now - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "Just now";

  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  let label = relativeTimeFormatter.format(-minutes, "minute");
  if (days > 0) label = relativeTimeFormatter.format(-days, "day");
  else if (hours > 0) label = relativeTimeFormatter.format(-hours, "hour");

  return label.replace(".", ""); // Intl returns "2 min. ago"
}
