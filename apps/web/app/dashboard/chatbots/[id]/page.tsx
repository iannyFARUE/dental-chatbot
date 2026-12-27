import { Suspense } from "react";
import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Chatbot" };

export default function ChatbotPage({ params }: PageProps<"/dashboard/chatbots/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-32 w-full" />}>
      <ChatbotPlaceholder params={params} />
    </Suspense>
  );
}

async function ChatbotPlaceholder({ params }: Pick<PageProps<"/dashboard/chatbots/[id]">, "params">) {
  const { id } = await params;
  return <ComingSoon title="Chatbot" description={`Details for chatbot ${id} will appear here.`} />;
}
