import { Skeleton } from "@/components/ui/skeleton";

const PLACEHOLDER_COUNT = 4;

/** Bar heights match RecentActivity's rows so the layout doesn't shift. */
export function RecentActivitySkeleton() {
  return (
    <div className="divide-y" role="status" aria-label="Loading recent activity">
      {Array.from({ length: PLACEHOLDER_COUNT }, (_, index) => (
        <div key={index} className="flex items-center gap-3 py-3">
          <Skeleton className="size-8 shrink-0 rounded-lg" />
          <div className="flex flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <Skeleton className="h-5 w-3/5" />
            <Skeleton className="h-5 w-40" />
          </div>
        </div>
      ))}
    </div>
  );
}
