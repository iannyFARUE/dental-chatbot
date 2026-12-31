import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Documents" };

export default function DocumentsPage() {
  return <ComingSoon title="Documents" description="For now, manage documents inside each chatbot." />;
}
