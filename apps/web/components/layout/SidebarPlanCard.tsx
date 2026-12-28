"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { BILLING_HREF, canUpgrade, PLANS, type PlanTier } from "@/lib/plans";

interface SidebarPlanCardProps {
  planTier: PlanTier;
}

export function SidebarPlanCard({ planTier }: SidebarPlanCardProps) {
  const { setOpenMobile } = useSidebar();
  const plan = PLANS[planTier];

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-700 bg-sidebar-accent/50 p-3 group-data-[collapsible=icon]:hidden md:max-lg:hidden">
      <div className="flex items-center justify-between text-xs">
        <span>Current plan</span>
        <Badge className="bg-indigo-500/20 text-indigo-200">{plan.name}</Badge>
      </div>
      <p className="text-xs text-slate-400">
        <span className="text-sm font-semibold text-white">${plan.pricePerMonth}</span> / month
      </p>
      {canUpgrade(planTier) && (
        <Button asChild className="h-10 w-full md:h-8">
          <Link href={BILLING_HREF} onClick={() => setOpenMobile(false)}>
            Upgrade plan
          </Link>
        </Button>
      )}
    </div>
  );
}
