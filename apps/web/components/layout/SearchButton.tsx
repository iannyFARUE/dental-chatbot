"use client";

import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useClientValue } from "@/hooks/use-client-value";

function getShortcutLabel(): string {
  return /Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘K" : "Ctrl K";
}

/** Looks like a search field, but is a button: Phase 3 makes it open the search palette. */
export function SearchButton() {
  const shortcut = useClientValue(getShortcutLabel);

  return (
    <Button
      variant="outline"
      aria-label="Search"
      className="size-10 border-transparent bg-transparent font-normal md:w-64 md:justify-start md:gap-2 md:border-border md:bg-background md:px-3 md:text-muted-foreground lg:w-96"
    >
      <Search className="size-5 md:size-4" aria-hidden />
      <span className="hidden md:inline">Search anything…</span>
      <kbd className="ml-auto hidden rounded border bg-card px-1.5 py-0.5 font-sans text-xs md:inline">
        {shortcut ?? "Ctrl K"}
      </kbd>
    </Button>
  );
}
