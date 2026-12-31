import { Suspense } from "react";
import { DocumentTable } from "@/components/chatbot/DocumentTable";
import { DocumentUploader } from "@/components/chatbot/DocumentUploader";
import { SectionErrorBoundary } from "@/components/common/SectionErrorBoundary";
import { Skeleton } from "@/components/ui/skeleton";
import type { ChatbotDetails } from "@/types/chatbot";

export function DocumentsTab({ chatbot }: { chatbot: ChatbotDetails }) {
  return (
    <div className="flex flex-col gap-6">
      <DocumentUploader chatbotId={chatbot.id} />
      <SectionErrorBoundary message="We couldn't load your documents.">
        <Suspense fallback={<DocumentTableSkeleton />}>
          <DocumentTable chatbotId={chatbot.id} />
        </Suspense>
      </SectionErrorBoundary>
    </div>
  );
}

function DocumentTableSkeleton() {
  return (
    <div className="flex flex-col gap-2" role="status" aria-label="Loading documents">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-full" />
    </div>
  );
}
