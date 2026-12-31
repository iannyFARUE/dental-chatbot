"use client";

import { useState, type ChangeEvent, type DragEvent } from "react";
import { CircleAlert, CircleCheck, Clock, Loader2, Upload } from "lucide-react";
import { PlanLimitBanner } from "@/components/chatbot/PlanLimitBanner";
import { Button } from "@/components/ui/button";
import { useDocumentUpload, type UploadItem } from "@/hooks/use-document-upload";
import { ACCEPTED_FILES } from "@/lib/documents";
import { cn } from "@/lib/utils";

const STATUS_DISPLAY = {
  queued: { label: "Queued", icon: Clock, className: "text-muted-foreground" },
  uploading: { label: "Uploading", icon: Loader2, className: "text-primary motion-safe:[&_svg]:animate-spin" },
  uploaded: { label: "Uploaded", icon: CircleCheck, className: "text-green-700" },
  failed: { label: "Failed", icon: CircleAlert, className: "text-destructive" },
} as const;

export function DocumentUploader({ chatbotId }: { chatbotId: string }) {
  const { items, limitMessage, addFiles, retry } = useDocumentUpload(chatbotId);
  const [isDragging, setIsDragging] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    addFiles(Array.from(event.target.files ?? []));
    event.target.value = ""; // so the same file can be picked again
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setIsDragging(false);
    const files = Array.from(event.dataTransfer.files);
    if (files.length > 0) addFiles(files);
  }

  return (
    <div className="flex flex-col gap-4">
      {limitMessage && (
        <PlanLimitBanner message={limitMessage} suggestion="Delete a document you no longer need to make room." />
      )}
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed bg-card px-5 py-8 text-center transition-colors hover:border-primary has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
          isDragging ? "border-primary bg-indigo-50" : "border-slate-300",
        )}
      >
        <Upload className="size-6 text-muted-foreground" aria-hidden />
        <span className="text-sm font-medium">Choose files or drop them here</span>
        <span className="text-sm text-muted-foreground">PDF, TXT or DOCX, up to 10 MB each</span>
        <input type="file" multiple accept={ACCEPTED_FILES} onChange={handleChange} className="sr-only" />
      </label>
      {items.length > 0 && (
        <ul className="divide-y rounded-xl border bg-card" aria-label="Uploads" aria-live="polite">
          {items.map((item) => (
            <UploadRow key={item.id} item={item} onRetry={() => retry(item)} />
          ))}
        </ul>
      )}
    </div>
  );
}

function UploadRow({ item, onRetry }: { item: UploadItem; onRetry: () => void }) {
  const { label, icon: Icon, className } = STATUS_DISPLAY[item.status];

  return (
    <li className="flex min-h-14 items-center gap-4 px-4 py-2 text-sm">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium" title={item.file.name}>
          {item.file.name}
        </p>
        {item.error && <p className="text-destructive">{item.error}</p>}
      </div>
      {item.canRetry && item.status === "failed" && (
        <Button variant="outline" className="h-10" onClick={onRetry} aria-label={`Retry ${item.file.name}`}>
          Retry
        </Button>
      )}
      <span className={cn("flex shrink-0 items-center gap-1.5", className)}>
        <Icon className="size-4" aria-hidden />
        {label}
      </span>
    </li>
  );
}
