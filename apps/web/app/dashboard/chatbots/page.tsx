import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Chatbots" };

export default function ChatbotsPage() {
  return <ComingSoon title="Chatbots" description="All of your clinic's chatbots will be listed here." />;
}
