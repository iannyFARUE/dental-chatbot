import Link from "next/link";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "documents", label: "Documents" },
  { id: "settings", label: "Settings" },
  { id: "embed", label: "Embed Code" },
] as const;

export type ChatbotTab = (typeof TABS)[number]["id"];

export function parseChatbotTab(value: string | string[] | undefined): ChatbotTab {
  return TABS.find(({ id }) => id === value)?.id ?? "overview";
}

interface ChatbotTabsProps {
  chatbotId: string;
  activeTab: ChatbotTab;
}

/** Links rather than ARIA tabs, because each tab has its own URL. */
export function ChatbotTabs({ chatbotId, activeTab }: ChatbotTabsProps) {
  return (
    <nav aria-label="Chatbot sections" className="flex gap-1 overflow-x-auto border-b">
      {TABS.map(({ id, label }) => (
        <Link
          key={id}
          href={`/dashboard/chatbots/${chatbotId}?tab=${id}`}
          aria-current={id === activeTab ? "page" : undefined}
          className={cn(
            "flex h-10 shrink-0 items-center rounded-t-sm border-b-2 px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset",
            id === activeTab
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
