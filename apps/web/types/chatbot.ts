import type { Chatbot } from "@/types/dashboard";

export type ChatbotLanguage = "en" | "es" | "fr";

export interface ChatbotDetails extends Chatbot {
  welcomeMessage: string;
  primaryColor: string; // hex, e.g. "#4F46E5"
  language: ChatbotLanguage;
}

export type DocumentStatus = "uploaded" | "processing" | "ready" | "failed";

export interface ChatbotDocument {
  id: string;
  filename: string;
  sizeBytes: number;
  status: DocumentStatus;
  createdAt: string; // ISO timestamp
}
