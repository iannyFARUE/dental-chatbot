"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createUploadPass } from "@/actions/documents";
import { apiClient } from "@/lib/api-client";
import { getFileError } from "@/lib/documents";
import { runAction } from "@/lib/run-action";
import type { ActionResult } from "@/types/actions";

export interface UploadItem {
  id: string;
  file: File;
  status: "queued" | "uploading" | "uploaded" | "failed";
  error?: string;
  canRetry?: boolean;
}

/** Sends the file straight to FastAPI, because Vercel limits request bodies to about 4.5 MB. */
async function uploadFile(chatbotId: string, file: File): Promise<ActionResult> {
  const pass = await createUploadPass(chatbotId);
  if (!pass.success) return pass;

  const body = new FormData();
  body.append("file", file);
  await apiClient("/api/v1/documents", { method: "POST", token: pass.data, body });
  return { success: true, data: null, error: null };
}

const pluralise = (count: number) => (count === 1 ? "1 document" : `${count} documents`);

export function useDocumentUpload(chatbotId: string) {
  const router = useRouter();
  const [items, setItems] = useState<UploadItem[]>([]);
  const [limitMessage, setLimitMessage] = useState<string | null>(null);
  const queue = useRef<UploadItem[]>([]);
  const isRunning = useRef(false);

  function updateItem(id: string, changes: Partial<UploadItem>) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  }

  /** One file at a time. A failure doesn't stop the rest. */
  async function processQueue() {
    if (isRunning.current) return;
    isRunning.current = true;
    let uploaded = 0;
    let failed = 0;

    for (let item = queue.current.shift(); item; item = queue.current.shift()) {
      const { id, file } = item;
      updateItem(id, { status: "uploading", error: undefined });
      const result = await runAction(() => uploadFile(chatbotId, file));
      if (result.success) {
        uploaded += 1;
        updateItem(id, { status: "uploaded" });
        router.refresh();
      } else {
        failed += 1;
        updateItem(id, { status: "failed", error: result.error, canRetry: true });
        if (result.code === "plan_limit_reached") setLimitMessage(result.error);
      }
    }

    isRunning.current = false;
    if (uploaded > 0) toast.success(`${pluralise(uploaded)} uploaded`);
    if (failed > 0) toast.error(`${pluralise(failed)} couldn't be uploaded`);
  }

  function enqueue(newItems: UploadItem[]) {
    setLimitMessage(null);
    queue.current.push(...newItems);
    void processQueue();
  }

  function addFiles(files: File[]) {
    const newItems = files.map((file): UploadItem => {
      const error = getFileError(file);
      const id = crypto.randomUUID();
      return error ? { id, file, status: "failed", error } : { id, file, status: "queued" };
    });
    // Finished uploads are in the table by now.
    setItems((current) => [...current.filter(({ status }) => status !== "uploaded"), ...newItems]);
    enqueue(newItems.filter(({ status }) => status === "queued"));
  }

  function retry(item: UploadItem) {
    updateItem(item.id, { status: "queued", error: undefined });
    enqueue([item]);
  }

  return { items, limitMessage, addFiles, retry };
}
