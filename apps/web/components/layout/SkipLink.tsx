export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only rounded-lg bg-primary text-sm font-medium text-primary-foreground outline-none focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:ring-3 focus:ring-ring/50"
    >
      Skip to content
    </a>
  );
}
