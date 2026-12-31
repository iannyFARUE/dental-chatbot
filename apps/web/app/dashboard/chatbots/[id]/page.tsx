import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChatbotTabs, parseChatbotTab, type ChatbotTab } from "@/components/chatbot/ChatbotTabs";
import { DocumentsTab } from "@/components/chatbot/DocumentsTab";
import { SettingsTab } from "@/components/chatbot/SettingsTab";
import { StatusBadge } from "@/components/chatbot/StatusBadge";
import { SectionErrorBoundary } from "@/components/common/SectionErrorBoundary";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getChatbot } from "@/lib/data/chatbots";
import type { ChatbotDetails } from "@/types/chatbot";

type ChatbotPageProps = PageProps<"/dashboard/chatbots/[id]">;

export const metadata: Metadata = { title: "Chatbot" };

export default function ChatbotPage({ params, searchParams }: ChatbotPageProps) {
  return (
    <SectionErrorBoundary message="We couldn't load this chatbot.">
      <Suspense fallback={<ChatbotSkeleton />}>
        <ChatbotContent params={params} searchParams={searchParams} />
      </Suspense>
    </SectionErrorBoundary>
  );
}

async function ChatbotContent({ params, searchParams }: ChatbotPageProps) {
  const [{ id }, { tab: tabParam }] = await Promise.all([params, searchParams]);
  const chatbot = await getChatbot(id);
  if (!chatbot) notFound();
  const tab = parseChatbotTab(tabParam);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex min-w-0 items-center gap-3">
        <h1 className="truncate text-2xl font-semibold tracking-tight">{chatbot.name}</h1>
        <StatusBadge status={chatbot.status} />
      </div>
      <ChatbotTabs chatbotId={chatbot.id} activeTab={tab} />
      <TabContent tab={tab} chatbot={chatbot} />
    </div>
  );
}

function TabContent({ tab, chatbot }: { tab: ChatbotTab; chatbot: ChatbotDetails }) {
  switch (tab) {
    case "documents":
      return <DocumentsTab chatbot={chatbot} />;
    case "settings":
      return <SettingsTab chatbot={chatbot} />;
    case "embed":
      return <TabPlaceholder message="Available once your chatbot is active." />;
    case "overview":
      return <TabPlaceholder message="Conversation analytics arrive with the chat widget." />;
  }
}

function TabPlaceholder({ message }: { message: string }) {
  return (
    <Card className="border px-5 py-12 text-center shadow-sm ring-0">
      <p className="text-sm text-muted-foreground">{message}</p>
    </Card>
  );
}

function ChatbotSkeleton() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Loading chatbot">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-10 w-full max-w-md" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
