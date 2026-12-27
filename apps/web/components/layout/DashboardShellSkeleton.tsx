import { Skeleton } from "@/components/ui/skeleton";

/** Static frame shown while the shell waits for the sidebar cookie. */
export function DashboardShellSkeleton() {
  return (
    <div className="flex min-h-svh w-full" aria-busy="true" aria-label="Loading dashboard">
      <div className="hidden w-12 shrink-0 bg-sidebar md:block lg:w-64" />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="h-16 shrink-0 border-b bg-card" />
        <div className="flex flex-col gap-6 p-4 md:p-6 lg:p-8">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    </div>
  );
}
