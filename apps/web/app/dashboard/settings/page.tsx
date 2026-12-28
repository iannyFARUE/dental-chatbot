import { Suspense } from "react";
import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { TeamSection } from "@/components/settings/TeamSection";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-6">
      <ComingSoon title="Settings" description="Profile, organisation and billing settings will appear here." />
      <Suspense fallback={<Skeleton className="h-48 w-full" />}>
        <TeamSection />
      </Suspense>
    </div>
  );
}
