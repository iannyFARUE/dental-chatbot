import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Create chatbot" };

export default function NewChatbotPage() {
  return <ComingSoon title="Create chatbot" description="You'll be able to set up a new chatbot here." />;
}
