import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ChatbotGrid } from "@/components/chatbot/ChatbotGrid";
import { ChatbotGridSkeleton } from "@/components/chatbot/ChatbotGridSkeleton";
import { SectionErrorBoundary } from "@/components/common/SectionErrorBoundary";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Chatbots" };

export default function ChatbotsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Chatbots</h1>
        <Button asChild className="h-10 w-full px-4 sm:w-auto">
          <Link href="/dashboard/chatbots/new">
            <Plus aria-hidden />
            New chatbot
          </Link>
        </Button>
      </div>
      <SectionErrorBoundary message="We couldn't load your chatbots.">
        <Suspense fallback={<ChatbotGridSkeleton />}>
          <ChatbotGrid />
        </Suspense>
      </SectionErrorBoundary>
    </div>
  );
}
