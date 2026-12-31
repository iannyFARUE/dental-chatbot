"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { fail, failFrom, INVALID_INPUT } from "@/lib/action-result";
import { apiClient } from "@/lib/api-client";
import { requireAccessToken } from "@/lib/data/auth";
import {
  createChatbotSchema,
  updateChatbotSchema,
  type CreateChatbotValues,
  type UpdateChatbotValues,
} from "@/lib/validations/chatbot";
import type { ActionResult } from "@/types/actions";
import type { components } from "@/types/api";

type ChatbotResponse = components["schemas"]["ChatbotResponse"];

const chatbotId = z.guid();

/** Chatbots also appear in the dashboard stats and search, so refresh the whole dashboard. */
const refreshDashboard = () => revalidatePath("/dashboard", "layout");

// redirect() works by throwing, so it always stays outside try/catch.

export async function createChatbot(values: CreateChatbotValues): Promise<ActionResult> {
  const parsed = createChatbotSchema.safeParse(values);
  if (!parsed.success) return fail(INVALID_INPUT);

  const token = await requireAccessToken();
  let chatbot: ChatbotResponse;
  try {
    chatbot = await apiClient<ChatbotResponse>("/api/v1/chatbots", {
      method: "POST",
      token,
      body: JSON.stringify(parsed.data),
    });
  } catch (error) {
    return failFrom(error);
  }
  refreshDashboard();
  redirect(`/dashboard/chatbots/${chatbot.id}?tab=documents`);
}

export async function updateChatbot(id: string, values: UpdateChatbotValues): Promise<ActionResult> {
  const parsed = updateChatbotSchema.safeParse(values);
  if (!parsed.success || !chatbotId.safeParse(id).success) return fail(INVALID_INPUT);
  const { name, welcomeMessage, primaryColor, language } = parsed.data;

  const token = await requireAccessToken();
  try {
    await apiClient(`/api/v1/chatbots/${id}`, {
      method: "PATCH",
      token,
      body: JSON.stringify({ name, welcome_message: welcomeMessage, primary_color: primaryColor, language }),
    });
  } catch (error) {
    return failFrom(error);
  }
  refreshDashboard();
  return { success: true, data: null, error: null };
}

export async function deleteChatbot(id: string): Promise<ActionResult> {
  if (!chatbotId.safeParse(id).success) return fail(INVALID_INPUT);

  const token = await requireAccessToken();
  try {
    await apiClient(`/api/v1/chatbots/${id}`, { method: "DELETE", token });
  } catch (error) {
    return failFrom(error);
  }
  refreshDashboard();
  redirect("/dashboard/chatbots");
}
