import Link from "next/link";
import { Bot } from "lucide-react";
import { CopyEmbedButton } from "@/components/chatbot/CopyEmbedButton";
import { Sparkline } from "@/components/chatbot/Sparkline";
import { StatusBadge } from "@/components/chatbot/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn, formatNumber } from "@/lib/utils";
import type { Chatbot } from "@/types/dashboard";

interface ChatbotCardProps {
  chatbot: Chatbot;
}

function getTrendLabel(trend: number[]): string {
  const first = formatNumber(trend[0] ?? 0);
  const last = formatNumber(trend[trend.length - 1] ?? 0);
  return `Conversations over the last 7 days: ${first} to ${last}`;
}

export function ChatbotCard({ chatbot }: ChatbotCardProps) {
  const { id, name, description, status, conversationCount, documentCount, conversationTrend } = chatbot;

  return (
    <Card className="border p-4 shadow-sm lg:p-5 ring-0 transition hover:shadow-md motion-safe:hover:-translate-y-0.5">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg",
            status === "active" ? "bg-indigo-50 text-indigo-600" : "bg-slate-100 text-slate-500",
          )}
          aria-hidden
        >
          <Bot className="size-5" />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="truncate text-sm font-semibold">{name}</h3>
          <StatusBadge status={status} />
        </div>
      </div>
      <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">{description}</p>
      <div className="mt-auto flex items-end justify-between gap-4">
        <dl className="flex gap-5">
          <Metric label="Conversations" value={conversationCount} />
          <Metric label="Documents" value={documentCount} />
        </dl>
        <Sparkline data={conversationTrend} aria-label={getTrendLabel(conversationTrend)} />
      </div>
      <Separator />
      <div className="@container grid grid-cols-3 gap-1.5 lg:gap-2">
        <Button asChild variant="outline" className="h-10 min-w-0 bg-card px-1 text-xs">
          <Link href={`/dashboard/chatbots/${id}/settings`} aria-label={`Configure ${name}`}>
            Configure
          </Link>
        </Button>
        <CopyEmbedButton chatbotId={id} chatbotName={name} />
        <Button asChild variant="outline" className="h-10 min-w-0 bg-card px-1 text-xs">
          <Link href={`/dashboard/analytics?chatbot=${id}`} aria-label={`Analytics for ${name}`}>
            Analytics
          </Link>
        </Button>
      </div>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-lg font-semibold">{formatNumber(value)}</dd>
    </div>
  );
}
