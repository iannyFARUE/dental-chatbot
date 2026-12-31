"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fail, failFrom, INVALID_INPUT } from "@/lib/action-result";
import { apiClient } from "@/lib/api-client";
import { requireAccessToken } from "@/lib/data/auth";
import type { ActionResult } from "@/types/actions";
import type { components } from "@/types/api";

type Schemas = components["schemas"];

const uuid = z.guid();

/** A 5-minute pass that can only upload to this chatbot. The access token never reaches the browser. */
export async function createUploadPass(chatbotId: string): Promise<ActionResult<string>> {
  if (!uuid.safeParse(chatbotId).success) return fail(INVALID_INPUT);

  const token = await requireAccessToken();
  try {
    const { upload_pass } = await apiClient<Schemas["UploadPassResponse"]>("/api/v1/documents/upload-pass", {
      method: "POST",
      token,
      body: JSON.stringify({ chatbot_id: chatbotId }),
    });
    return { success: true, data: upload_pass, error: null };
  } catch (error) {
    return failFrom(error);
  }
}

/** A link that downloads the file. It expires after 60 seconds. */
export async function createDownloadUrl(documentId: string): Promise<ActionResult<string>> {
  if (!uuid.safeParse(documentId).success) return fail(INVALID_INPUT);

  const token = await requireAccessToken();
  try {
    const { url } = await apiClient<Schemas["DownloadUrlResponse"]>(`/api/v1/documents/${documentId}/download-url`, {
      token,
    });
    return { success: true, data: url, error: null };
  } catch (error) {
    return failFrom(error);
  }
}

export async function deleteDocument(documentId: string): Promise<ActionResult> {
  if (!uuid.safeParse(documentId).success) return fail(INVALID_INPUT);

  const token = await requireAccessToken();
  try {
    await apiClient(`/api/v1/documents/${documentId}`, { method: "DELETE", token });
  } catch (error) {
    return failFrom(error);
  }
  revalidatePath("/dashboard", "layout"); // document counts appear across the dashboard
  return { success: true, data: null, error: null };
}
