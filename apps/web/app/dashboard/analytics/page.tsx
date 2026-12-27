import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Analytics" };

export default function AnalyticsPage() {
  return <ComingSoon title="Analytics" description="Conversation trends for your chatbots will appear here." />;
}
