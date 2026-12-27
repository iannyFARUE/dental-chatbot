"use client";

import { Clipboard } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getEmbedSnippet } from "@/lib/embed";

interface CopyEmbedButtonProps {
  chatbotId: string;
  chatbotName: string;
}

export function CopyEmbedButton({ chatbotId, chatbotName }: CopyEmbedButtonProps) {
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(getEmbedSnippet(chatbotId));
      toast.success("Embed code copied!");
    } catch {
      toast.error("Couldn't copy — select and copy manually");
    }
  }

  return (
    <Button
      variant="outline"
      className="h-10 min-w-0 gap-1 bg-card px-1 text-xs"
      onClick={handleCopy}
      aria-label={`Embed code for ${chatbotName}`}
    >
      <Clipboard className="size-3.5 @max-[19rem]:hidden" aria-hidden />
      Embed code
    </Button>
  );
}
