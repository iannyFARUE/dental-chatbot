import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const PLACEHOLDER_COUNT = 4;

/** Bar heights match StatCard's line heights so the layout doesn't shift. */
export function StatsGridSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      role="status"
      aria-label="Loading stats"
    >
      {Array.from({ length: PLACEHOLDER_COUNT }, (_, index) => (
        <Card key={index} className="gap-3 border p-4 shadow-sm ring-0 2xl:p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-8 w-16" />
            </div>
            <Skeleton className="size-9 rounded-lg" />
          </div>
          <Skeleton className="h-4 w-32" />
        </Card>
      ))}
    </div>
  );
}
