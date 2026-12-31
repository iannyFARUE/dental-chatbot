import type { PlanTier } from "@/lib/plans";

export interface CurrentUser {
  id: string;
  name: string;
  shortName: string; // used in greetings, e.g. "Dr. Chen"
  email: string;
  initials: string;
  role: "owner" | "member";
}

export interface Organisation {
  id: string;
  name: string;
  planTier: PlanTier;
}

export type ChatbotStatus = "active" | "draft";

/** A chatbot as listed in the grid and search. */
export interface Chatbot {
  id: string;
  name: string;
  status: ChatbotStatus;
  documentCount: number;
  createdAt: string; // ISO timestamp
}

export interface StatDelta {
  label: string; // e.g. "+18.2%", "-0.4s faster", "+1 this month"
  spokenLabel: string; // for screen readers, e.g. "up 18.2%"
  isPositive: boolean; // drives green vs red; a faster response time is positive
}

export interface DashboardStat {
  key: "chatbots" | "conversations" | "responseTime" | "documents";
  label: string;
  value: string; // already formatted: "641", "1.2s", or "—" when there's no data yet
  delta?: StatDelta;
}

export interface ActivityItem {
  id: string;
  question: string; // patient's message, shown in quotes
  chatbotId: string;
  chatbotName: string;
  occurredAt: string; // ISO timestamp
}

export interface Notification {
  id: string;
  title: string;
  occurredAt: string; // ISO timestamp
  isRead: boolean;
}
