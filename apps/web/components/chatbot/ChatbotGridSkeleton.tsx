import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

const PLACEHOLDER_COUNT = 3;

/** Bar heights match ChatbotCard's line heights so the layout doesn't shift. */
export function ChatbotGridSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3"
      role="status"
      aria-label="Loading chatbots"
    >
      {Array.from({ length: PLACEHOLDER_COUNT }, (_, index) => (
        <ChatbotCardSkeleton key={index} />
      ))}
    </div>
  );
}

function ChatbotCardSkeleton() {
  return (
    <Card className="border p-4 shadow-sm lg:p-5 ring-0">
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-lg" />
        <div className="flex flex-col gap-1">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      </div>
      <Skeleton className="h-10 w-4/5" />
      <div className="mt-auto flex items-end justify-between gap-4">
        <Skeleton className="h-11 w-36" />
        <Skeleton className="h-8 w-18" />
      </div>
      <Separator />
      <div className="grid grid-cols-3 gap-1.5 lg:gap-2">
        <Skeleton className="h-10" />
        <Skeleton className="h-10" />
        <Skeleton className="h-10" />
      </div>
    </Card>
  );
}
