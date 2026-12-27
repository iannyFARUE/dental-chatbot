"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import type { Plan } from "@/types/dashboard";

interface SidebarPlanCardProps {
  plan: Plan;
}

export function SidebarPlanCard({ plan }: SidebarPlanCardProps) {
  const { setOpenMobile } = useSidebar();

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-700 bg-sidebar-accent/50 p-3 group-data-[collapsible=icon]:hidden md:max-lg:hidden">
      <div className="flex items-center justify-between text-xs">
        <span>Current plan</span>
        <Badge className="bg-indigo-500/20 text-indigo-200">{plan.name}</Badge>
      </div>
      <p className="text-xs text-slate-400">
        <span className="text-sm font-semibold text-white">${plan.pricePerMonth}</span> / month
      </p>
      <Button asChild className="w-full">
        <Link href="/dashboard/settings#billing" onClick={() => setOpenMobile(false)}>
          Upgrade plan
        </Link>
      </Button>
    </div>
  );
}
