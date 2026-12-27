"use client";

import { useState, type ReactNode } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { useMediaQuery } from "@/hooks/use-media-query";

interface DashboardSidebarProviderProps {
  defaultOpen: boolean;
  children: ReactNode;
}

/** Forces icon-only mode below 1024px; the saved open state only applies above it. */
export function DashboardSidebarProvider({
  defaultOpen,
  children,
}: DashboardSidebarProviderProps) {
  const [open, setOpen] = useState(defaultOpen);
  const isBelowDesktop = useMediaQuery("(max-width: 1023px)");

  function handleOpenChange(nextOpen: boolean) {
    if (!isBelowDesktop) {
      setOpen(nextOpen);
      return;
    }
    // shadcn writes the cookie right after this callback, even though Ctrl/⌘+B does
    // nothing at this width. Put the saved desktop preference back.
    queueMicrotask(() => {
      document.cookie = `sidebar_state=${open}; path=/; max-age=${60 * 60 * 24 * 7}`;
    });
  }

  return (
    <SidebarProvider
      open={isBelowDesktop ? false : open}
      onOpenChange={handleOpenChange}
      // The width override stops the server-rendered sidebar flashing expanded on tablets.
      className="md:max-lg:[--sidebar-width:3rem]! motion-reduce:**:data-[slot^=sidebar]:transition-none"
    >
      {children}
    </SidebarProvider>
  );
}
