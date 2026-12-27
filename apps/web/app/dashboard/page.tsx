import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChatbotGrid } from "@/components/chatbot/ChatbotGrid";
import { ChatbotGridSkeleton } from "@/components/chatbot/ChatbotGridSkeleton";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { StatsGrid } from "@/components/dashboard/StatsGrid";
import { StatsGridSkeleton } from "@/components/dashboard/StatsGridSkeleton";
import { APP_NAME } from "@/lib/constants";

// The layout title template only applies to child segments, not to this page.
export const metadata: Metadata = { title: { absolute: `Dashboard · ${APP_NAME}` } };

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      <DashboardHeader />
      <Suspense fallback={<StatsGridSkeleton />}>
        <StatsGrid />
      </Suspense>
      <section className="flex flex-col gap-4" aria-labelledby="chatbots-heading">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 id="chatbots-heading" className="text-base font-semibold">
              Your chatbots
            </h2>
            <p className="text-sm text-muted-foreground">Manage and monitor your clinic&apos;s AI assistants</p>
          </div>
          <Link
            href="/dashboard/chatbots"
            className="shrink-0 rounded-sm py-2 text-sm font-medium text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            View all
          </Link>
        </div>
        <Suspense fallback={<ChatbotGridSkeleton />}>
          <ChatbotGrid />
        </Suspense>
      </section>
    </div>
  );
}
