/** "Dr. Sarah Chen" → "Dr. Chen", "Jane Smith" → "Jane". Used in greetings. */
export function getShortName(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (/^dr\.?$/i.test(parts[0]) && parts.length > 1) return `Dr. ${parts[parts.length - 1]}`;
  return parts[0];
}

/** "Dr. Sarah Chen" → "SC" */
export function getInitials(name: string): string {
  const parts = name.trim().replace(/^dr\.?\s+/i, "").split(/\s+/);
  const last = parts.length > 1 ? parts[parts.length - 1] : "";
  return `${parts[0].charAt(0)}${last.charAt(0)}`.toUpperCase();
}
