import type { Chatbot, CurrentUser, DashboardStat, Organisation } from "@/types/dashboard";

export const MOCK_CURRENT_USER: CurrentUser = {
  id: "user-1",
  name: "Dr. Sarah Chen",
  shortName: "Dr. Chen",
  initials: "SC",
};

export const MOCK_ORGANISATION: Organisation = {
  id: "org-1",
  name: "Bright Smile Dental Group",
  plan: { name: "Starter", pricePerMonth: 49 },
};

export const MOCK_DASHBOARD_STATS: DashboardStat[] = [
  {
    key: "chatbots",
    label: "Total chatbots",
    value: "3",
    delta: { label: "+1 this month", isPositive: true },
  },
  {
    key: "conversations",
    label: "Conversations this month",
    value: "641",
    delta: { label: "+18.2%", isPositive: true },
  },
  {
    key: "responseTime",
    label: "Avg. response time",
    value: "1.2s",
    delta: { label: "-0.4s faster", isPositive: true },
  },
  {
    key: "documents",
    label: "Documents uploaded",
    value: "14",
    delta: { label: "+3 this month", isPositive: true },
  },
];

export const MOCK_CHATBOTS: Chatbot[] = [
  {
    id: "reception-bot",
    name: "Reception Bot",
    description: "Handles opening hours, location, and general questions",
    status: "active",
    conversationCount: 423,
    documentCount: 6,
    conversationTrend: [42, 50, 46, 59, 54, 66, 71],
  },
  {
    id: "faq-assistant",
    name: "FAQ Assistant",
    description: "Answers common questions about treatments and insurance",
    status: "active",
    conversationCount: 218,
    documentCount: 4,
    conversationTrend: [22, 26, 24, 32, 29, 36, 40],
  },
  {
    id: "appointment-helper",
    name: "Appointment Helper",
    description: "Guides patients through booking and appointment prep",
    status: "draft",
    conversationCount: 0,
    documentCount: 1,
    conversationTrend: [0, 0, 0, 0, 0, 0, 0],
  },
];
