import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function ChatbotEmptyState() {
  return (
    <Card className="items-center border border-dashed border-slate-300 px-5 py-12 text-center ring-0">
      <div className="flex flex-col gap-1">
        <h3 className="text-base font-semibold">Create your first chatbot</h3>
        <p className="text-sm text-muted-foreground">
          Upload your clinic&apos;s documents and let it answer patient questions 24/7.
        </p>
      </div>
      <Button asChild className="h-10 px-4">
        <Link href="/dashboard/chatbots/new">
          <Plus aria-hidden />
          Create chatbot
        </Link>
      </Button>
    </Card>
  );
}
