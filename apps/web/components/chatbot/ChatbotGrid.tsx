import { ChatbotCard } from "@/components/chatbot/ChatbotCard";
import { ChatbotEmptyState } from "@/components/chatbot/ChatbotEmptyState";
import { getChatbots } from "@/lib/data/dashboard";

export async function ChatbotGrid() {
  const chatbots = await getChatbots();

  if (chatbots.length === 0) {
    return <ChatbotEmptyState />;
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
      {chatbots.map((chatbot) => (
        <ChatbotCard key={chatbot.id} chatbot={chatbot} />
      ))}
    </div>
  );
}
