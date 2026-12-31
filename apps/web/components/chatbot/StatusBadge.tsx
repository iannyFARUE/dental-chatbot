import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { DocumentStatus } from "@/types/chatbot";
import type { ChatbotStatus } from "@/types/dashboard";

type Status = ChatbotStatus | DocumentStatus;

interface StatusBadgeProps {
  status: Status;
}

const STATUS_STYLES: Record<Status, { label: string; badge: string; dot: string }> = {
  active: { label: "Active", badge: "bg-green-100 text-green-700", dot: "bg-green-500" },
  draft: { label: "Draft", badge: "bg-slate-100 text-slate-600", dot: "bg-slate-400" },
  uploaded: { label: "Uploaded", badge: "bg-blue-100 text-blue-700", dot: "bg-blue-500" },
  processing: { label: "Processing", badge: "bg-amber-100 text-amber-700", dot: "bg-amber-500" },
  ready: { label: "Ready", badge: "bg-green-100 text-green-700", dot: "bg-green-500" },
  failed: { label: "Failed", badge: "bg-red-100 text-red-700", dot: "bg-red-500" },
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
