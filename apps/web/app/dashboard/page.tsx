import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { APP_NAME } from "@/lib/constants";

// The layout title template only applies to child segments, not to this page.
export const metadata: Metadata = { title: { absolute: `Dashboard · ${APP_NAME}` } };

export default function DashboardPage() {
  return <ComingSoon title="Dashboard" description="Your clinic's stats and chatbots will appear here." />;
}
