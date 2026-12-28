import { MessageSquare } from "lucide-react";
import { RelativeTime } from "@/components/common/RelativeTime";
import { Badge } from "@/components/ui/badge";
import { getRecentActivity } from "@/lib/data/dashboard";
import type { ActivityItem } from "@/types/dashboard";

export async function RecentActivity() {
  const items = await getRecentActivity();

  if (items.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No conversations yet. Activity will appear here once your chatbot is live.
      </p>
    );
  }

  return (
    <ul className="divide-y">
      {items.map((item) => (
        <ActivityRow key={item.id} item={item} />
      ))}
    </ul>
  );
}

function ActivityRow({ item }: { item: ActivityItem }) {
  return (
    <li className="flex items-center gap-3 py-3">
      <div
        className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500"
        aria-hidden
      >
        <MessageSquare className="size-4" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
        <p className="truncate text-sm sm:flex-1" title={item.question}>
          &ldquo;{item.question}&rdquo;
        </p>
        <div className="flex min-w-0 items-center justify-between gap-4">
          <Badge variant="secondary" className="min-w-0 shrink">
            <span className="truncate">{item.chatbotName}</span>
          </Badge>
          <RelativeTime iso={item.occurredAt} className="min-w-18 text-right" />
        </div>
      </div>
    </li>
  );
}
