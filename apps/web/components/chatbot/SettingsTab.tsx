import { ChatbotForm } from "@/components/chatbot/ChatbotForm";
import { DeleteChatbotDialog } from "@/components/chatbot/DeleteChatbotDialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/data/dashboard";
import type { ChatbotDetails } from "@/types/chatbot";

/** Only owners can delete. The API enforces this too. */
export async function SettingsTab({ chatbot }: { chatbot: ChatbotDetails }) {
  const user = await getCurrentUser();

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Chatbot settings</CardTitle>
        </CardHeader>
        <CardContent>
          <ChatbotForm chatbot={chatbot} />
        </CardContent>
      </Card>
      {user.role === "owner" && (
        <Card>
          <CardHeader>
            <CardTitle>Delete chatbot</CardTitle>
            <CardDescription>This also deletes all of its documents. It can&apos;t be undone.</CardDescription>
          </CardHeader>
          <CardContent>
            <DeleteChatbotDialog chatbotId={chatbot.id} chatbotName={chatbot.name} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
