import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ChatbotStatus } from "@/types/dashboard";

interface StatusBadgeProps {
  status: ChatbotStatus;
}

const STATUS_STYLES: Record<ChatbotStatus, { label: string; badge: string; dot: string }> = {
  active: { label: "Active", badge: "bg-green-100 text-green-700", dot: "bg-green-500" },
  draft: { label: "Draft", badge: "bg-slate-100 text-slate-600", dot: "bg-slate-400" },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, badge, dot } = STATUS_STYLES[status];

  return (
    <Badge className={badge}>
      <span className={cn("size-1.5 rounded-full", dot)} aria-hidden />
      {label}
    </Badge>
  );
}
