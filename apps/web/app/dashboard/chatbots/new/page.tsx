import type { Metadata } from "next";
import { ChatbotForm } from "@/components/chatbot/ChatbotForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Create chatbot" };

export default function NewChatbotPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Create chatbot</h1>
      <Card>
        <CardHeader>
          <CardTitle>Name your chatbot</CardTitle>
          <CardDescription>
            Next, you&apos;ll upload your documents. You can change the welcome message, color and language later in
            its settings.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChatbotForm />
        </CardContent>
      </Card>
    </div>
  );
}
