"use client";

import { useEffect, useRef } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";

export function MobileNavButton() {
  const { openMobile, setOpenMobile } = useSidebar();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // The shadcn sheet has no trigger to return focus to, so do it here when it closes.
  useEffect(() => {
    if (wasOpen.current && !openMobile) buttonRef.current?.focus();
    wasOpen.current = openMobile;
  }, [openMobile]);

  return (
    <Button
      ref={buttonRef}
      variant="ghost"
      className="-ml-2 size-10 md:hidden"
      aria-label="Open navigation"
      aria-expanded={openMobile}
      onClick={() => setOpenMobile(true)}
    >
      <Menu className="size-5" aria-hidden />
    </Button>
  );
}
