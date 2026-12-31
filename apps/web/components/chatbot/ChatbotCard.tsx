import Link from "next/link";
import { Bot } from "lucide-react";
import { StatusBadge } from "@/components/chatbot/StatusBadge";
import { TrainingNote } from "@/components/chatbot/TrainingNote";
import { RelativeTime } from "@/components/common/RelativeTime";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn, formatNumber } from "@/lib/utils";
import type { Chatbot } from "@/types/dashboard";

interface ChatbotCardProps {
  chatbot: Chatbot;
}

export function ChatbotCard({ chatbot }: ChatbotCardProps) {
  const { id, name, status, documentCount, createdAt } = chatbot;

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
          <h3 className="truncate text-sm font-semibold">
            <Link href={`/dashboard/chatbots/${id}`} className="rounded-sm hover:underline">
              {name}
            </Link>
          </h3>
          <StatusBadge status={status} />
        </div>
      </div>
      <dl className="flex items-end gap-6">
        <div className="flex flex-col-reverse">
          <dt className="text-xs text-muted-foreground">{documentCount === 1 ? "Document" : "Documents"}</dt>
          <dd className="text-lg font-semibold">{formatNumber(documentCount)}</dd>
        </div>
        <div className="flex flex-col-reverse gap-1">
          <dt className="text-xs text-muted-foreground">Created</dt>
          <dd>
            <RelativeTime iso={createdAt} />
          </dd>
        </div>
      </dl>
      {documentCount > 0 && <TrainingNote />}
      <Separator className="mt-auto" />
      <Button asChild variant="outline" className="h-10 bg-card">
        <Link href={`/dashboard/chatbots/${id}?tab=settings`} aria-label={`Configure ${name}`}>
          Configure
        </Link>
      </Button>
    </Card>
  );
}
