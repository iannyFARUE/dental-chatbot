import { z } from "zod";

// Same rules as the API, which is the source of truth.
const name = z.string().trim().min(2, "Use at least 2 characters").max(60, "Use 60 characters or fewer");

export const createChatbotSchema = z.object({ name });

export const updateChatbotSchema = z.object({
  name,
  welcomeMessage: z.string().trim().min(1, "Enter a welcome message").max(280, "Use 280 characters or fewer"),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Use a hex color like #4F46E5"),
  language: z.enum(["en", "es", "fr"]),
});

export type CreateChatbotValues = z.infer<typeof createChatbotSchema>;
export type UpdateChatbotValues = z.infer<typeof updateChatbotSchema>;
