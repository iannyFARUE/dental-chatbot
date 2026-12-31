import { Bot, Clock, FileText, MessageSquare, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { DashboardStat } from "@/types/dashboard";

interface StatCardProps {
  stat: DashboardStat;
}

const STAT_ICONS: Record<DashboardStat["key"], { icon: LucideIcon; className: string }> = {
  chatbots: { icon: Bot, className: "bg-indigo-50 text-indigo-600" },
  conversations: { icon: MessageSquare, className: "bg-sky-50 text-sky-600" },
  responseTime: { icon: Clock, className: "bg-amber-50 text-amber-600" },
  documents: { icon: FileText, className: "bg-emerald-50 text-emerald-600" },
};

function getSpokenLabel({ label, value, delta }: DashboardStat): string {
  const spokenValue = value === "—" ? "no data yet" : value;
  return delta ? `${label}, ${spokenValue}, ${delta.spokenLabel} vs last month` : `${label}, ${spokenValue}`;
}

export function StatCard({ stat }: StatCardProps) {
  const { icon: Icon, className: iconClassName } = STAT_ICONS[stat.key];

  return (
    <Card className="gap-3 border p-4 shadow-sm ring-0 2xl:p-5">
      <p className="sr-only">{getSpokenLabel(stat)}</p>
      <div className="flex items-start justify-between gap-2" aria-hidden>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-xs text-muted-foreground">{stat.label}</p>
          <p className="text-2xl font-semibold tracking-tight">{stat.value}</p>
        </div>
        <div
          className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", iconClassName)}
        >
          <Icon className="size-5" />
        </div>
      </div>
      {stat.delta && (
        <p className="text-xs text-muted-foreground" aria-hidden>
          <span className={cn("font-medium", stat.delta.isPositive ? "text-green-700" : "text-red-600")}>
            {stat.delta.label}
          </span>{" "}
          vs last month
        </p>
      )}
    </Card>
  );
}
