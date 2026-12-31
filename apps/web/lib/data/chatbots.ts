import "server-only";
import { cache } from "react";
import { z } from "zod";
import { createClient } from "@/lib/supabase-server";
import type { ChatbotDetails, ChatbotDocument, ChatbotLanguage, DocumentStatus } from "@/types/chatbot";
import type { Chatbot, ChatbotStatus } from "@/types/dashboard";

// RLS limits every read here to the signed-in user's clinic.

interface ChatbotRow {
  id: string;
  name: string;
  status: ChatbotStatus;
  created_at: string;
  documents: { count: number }[];
}

interface ChatbotDetailsRow extends ChatbotRow {
  welcome_message: string;
  primary_color: string;
  language: ChatbotLanguage;
}

interface DocumentRow {
  id: string;
  filename: string;
  size_bytes: number;
  status: DocumentStatus;
  created_at: string;
}

const LIST_COLUMNS = "id, name, status, created_at, documents(count)";

function toChatbot(row: ChatbotRow): Chatbot {
  return {
    id: row.id,
    name: row.name,
    status: row.status,
    documentCount: row.documents[0]?.count ?? 0,
    createdAt: row.created_at,
  };
}

/** Newest first. Cached per request, so the stats, grid and search share one query. */
export const getChatbots = cache(async (): Promise<Chatbot[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("chatbots")
    .select(LIST_COLUMNS)
    .order("created_at", { ascending: false })
    .overrideTypes<ChatbotRow[], { merge: false }>();
  if (error) throw new Error("Couldn't load chatbots", { cause: error });
  return data.map(toChatbot);
});

/** Null if it doesn't exist or belongs to another clinic. */
export const getChatbot = cache(async (id: string): Promise<ChatbotDetails | null> => {
  if (!z.guid().safeParse(id).success) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("chatbots")
    .select(`${LIST_COLUMNS}, welcome_message, primary_color, language`)
    .eq("id", id)
    .maybeSingle()
    .overrideTypes<ChatbotDetailsRow, { merge: false }>();
  if (error) throw new Error("Couldn't load the chatbot", { cause: error });
  if (!data) return null;
  return {
    ...toChatbot(data),
    welcomeMessage: data.welcome_message,
    primaryColor: data.primary_color,
    language: data.language,
  };
});

/** Newest first. */
export async function getDocuments(chatbotId: string): Promise<ChatbotDocument[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("documents")
    .select("id, filename, size_bytes, status, created_at")
    .eq("chatbot_id", chatbotId)
    .order("created_at", { ascending: false })
    .overrideTypes<DocumentRow[], { merge: false }>();
  if (error) throw new Error("Couldn't load documents", { cause: error });
  return data.map((row) => ({
    id: row.id,
    filename: row.filename,
    sizeBytes: row.size_bytes,
    status: row.status,
    createdAt: row.created_at,
  }));
}
