import { Suspense } from "react";
import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Configure" };

export default function ChatbotSettingsPage({ params }: PageProps<"/dashboard/chatbots/[id]/settings">) {
  return (
    <Suspense fallback={<Skeleton className="h-32 w-full" />}>
      <ChatbotSettingsPlaceholder params={params} />
    </Suspense>
  );
}

async function ChatbotSettingsPlaceholder({ params }: Pick<PageProps<"/dashboard/chatbots/[id]/settings">, "params">) {
  const { id } = await params;
  return <ComingSoon title="Configure" description={`Settings for chatbot ${id} will appear here.`} />;
}
