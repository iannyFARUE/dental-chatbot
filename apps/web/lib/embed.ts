/** Placeholder. The real widget URL and snippet come from slice 04 (Chat Widget). */
const WIDGET_SCRIPT_URL = "https://widget.example.com/widget.js";

export function getEmbedSnippet(chatbotId: string): string {
  return `<script src="${WIDGET_SCRIPT_URL}" data-chatbot-id="${chatbotId}" async></script>`;
}
