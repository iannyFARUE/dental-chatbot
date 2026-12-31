import { Suspense } from "react";
import type { Metadata } from "next";
import { ChatbotGrid } from "@/components/chatbot/ChatbotGrid";
import { ChatbotGridSkeleton } from "@/components/chatbot/ChatbotGridSkeleton";
import { SectionErrorBoundary } from "@/components/common/SectionErrorBoundary";
import { ViewAllLink } from "@/components/common/ViewAllLink";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { RecentActivitySkeleton } from "@/components/dashboard/RecentActivitySkeleton";
import { StatsGrid } from "@/components/dashboard/StatsGrid";
import { StatsGridSkeleton } from "@/components/dashboard/StatsGridSkeleton";
import { Card } from "@/components/ui/card";
import { APP_NAME } from "@/lib/constants";

// The layout title template only applies to child segments, not to this page.
export const metadata: Metadata = { title: { absolute: `Dashboard · ${APP_NAME}` } };

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      <DashboardHeader />
      <section aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="sr-only">
          Clinic stats
        </h2>
        <SectionErrorBoundary message="We couldn't load your stats.">
          <Suspense fallback={<StatsGridSkeleton />}>
            <StatsGrid />
          </Suspense>
        </SectionErrorBoundary>
      </section>
      <section className="flex flex-col gap-4" aria-labelledby="chatbots-heading">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 id="chatbots-heading" className="text-base font-semibold">
              Your chatbots
            </h2>
            <p className="text-sm text-muted-foreground">Manage and monitor your clinic&apos;s AI assistants</p>
          </div>
          <ViewAllLink href="/dashboard/chatbots" label="chatbots" />
        </div>
        <SectionErrorBoundary message="We couldn't load your chatbots.">
          <Suspense fallback={<ChatbotGridSkeleton />}>
            <ChatbotGrid />
          </Suspense>
        </SectionErrorBoundary>
      </section>
      <section aria-labelledby="activity-heading">
        <Card className="gap-1 border p-4 shadow-sm ring-0 lg:p-5">
          <div className="flex items-center justify-between gap-4">
            <h2 id="activity-heading" className="text-base font-semibold">
              Recent activity
            </h2>
            <ViewAllLink href="/dashboard/analytics" label="activity" />
          </div>
          <Suspense fallback={<RecentActivitySkeleton />}>
            <RecentActivity />
          </Suspense>
        </Card>
      </section>
    </div>
  );
}
