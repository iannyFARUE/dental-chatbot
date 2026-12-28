import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { DashboardShellSkeleton } from "@/components/layout/DashboardShellSkeleton";
import { DashboardSidebarProvider } from "@/components/layout/DashboardSidebarProvider";
import { SkipLink } from "@/components/layout/SkipLink";
import { Topbar } from "@/components/layout/Topbar";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { APP_NAME } from "@/lib/constants";
import { getCurrentUser, getOrganisation } from "@/lib/data/dashboard";

export const metadata: Metadata = {
  title: { template: `%s · ${APP_NAME}`, default: APP_NAME },
};

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <>
      <SkipLink />
      <Suspense fallback={<DashboardShellSkeleton />}>
        <DashboardShell>{children}</DashboardShell>
      </Suspense>
      <Toaster theme="light" position="bottom-right" duration={3000} />
    </>
  );
}

async function DashboardShell({ children }: { children: ReactNode }) {
  const [cookieStore, user, organisation] = await Promise.all([
    cookies(),
    getCurrentUser(),
    getOrganisation(),
  ]);
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";

  return (
    <TooltipProvider>
      <DashboardSidebarProvider defaultOpen={defaultOpen}>
        <AppSidebar user={user} organisation={organisation} />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar user={user} organisation={organisation} />
          <main id="main" tabIndex={-1} className="flex-1 scroll-mt-16 p-4 outline-none md:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </DashboardSidebarProvider>
    </TooltipProvider>
  );
}
