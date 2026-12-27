import { Skeleton } from "@/components/ui/skeleton";

/** Kept generic because it's also the fallback for every route nested under /dashboard. */
export default function DashboardLoading() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Loading page">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
