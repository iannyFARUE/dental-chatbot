export interface CurrentUser {
  id: string;
  name: string;
  shortName: string; // used in greetings, e.g. "Dr. Chen"
  initials: string;
}

export interface Plan {
  name: string;
  pricePerMonth: number; // USD
}

export interface Organisation {
  id: string;
  name: string;
  plan: Plan;
}

export type ChatbotStatus = "active" | "draft";

export interface Chatbot {
  id: string;
  name: string;
  description: string;
  status: ChatbotStatus;
  conversationCount: number;
  documentCount: number;
  conversationTrend: number[]; // last 7 days, oldest first
}

export interface StatDelta {
  label: string; // e.g. "+18.2%", "-0.4s faster", "+1 this month"
  isPositive: boolean; // drives green vs red; a faster response time is positive
}

export interface DashboardStat {
  key: "chatbots" | "conversations" | "responseTime" | "documents";
  label: string;
  value: string; // already formatted: "641", "1.2s"
  delta: StatDelta;
}
