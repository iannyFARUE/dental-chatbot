import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ChatbotNotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <h1 className="text-xl font-semibold tracking-tight">Chatbot not found</h1>
      <p className="text-sm text-muted-foreground">It may have been deleted, or the link may be wrong.</p>
      <Button asChild className="h-10 px-4">
        <Link href="/dashboard/chatbots">Back to chatbots</Link>
      </Button>
    </div>
  );
}
