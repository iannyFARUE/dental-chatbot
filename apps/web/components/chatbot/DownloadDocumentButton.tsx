"use client";

import { useTransition } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { createDownloadUrl } from "@/actions/documents";
import { Button } from "@/components/ui/button";
import { runAction } from "@/lib/run-action";

interface DownloadDocumentButtonProps {
  documentId: string;
  filename: string;
}

export function DownloadDocumentButton({ documentId, filename }: DownloadDocumentButtonProps) {
  const [isPending, startDownload] = useTransition();

  function handleDownload() {
    startDownload(async () => {
      const result = await runAction(() => createDownloadUrl(documentId));
      // The link is served as an attachment, so the page stays open.
      if (result.success) window.location.assign(result.data);
      else toast.error(result.error);
    });
  }

  return (
    <Button
      variant="ghost"
      className="size-10"
      onClick={handleDownload}
      disabled={isPending}
      aria-label={`Download ${filename}`}
    >
      <Download aria-hidden />
    </Button>
  );
}
