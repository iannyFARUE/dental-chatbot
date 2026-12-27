"use client";

import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";

export function MobileNavButton() {
  const { openMobile, setOpenMobile } = useSidebar();

  return (
    <Button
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
