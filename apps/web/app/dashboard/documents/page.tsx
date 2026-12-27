import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Documents" };

export default function DocumentsPage() {
  return <ComingSoon title="Documents" description="The documents your chatbots answer from will be listed here." />;
}
