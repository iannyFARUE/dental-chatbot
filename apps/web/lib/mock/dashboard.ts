import type {
  ActivityItem,
  Chatbot,
  CurrentUser,
  DashboardStat,
  Notification,
  Organisation,
} from "@/types/dashboard";

export const MOCK_CURRENT_USER: CurrentUser = {
  id: "user-1",
  name: "Dr. Sarah Chen",
  shortName: "Dr. Chen",
  email: "sarah.chen@brightsmile.example",
  initials: "SC",
};

export const MOCK_ORGANISATION: Organisation = {
  id: "org-1",
  name: "Bright Smile Dental Group",
  planTier: "starter",
};

export const MOCK_DASHBOARD_STATS: DashboardStat[] = [
  {
    key: "chatbots",
    label: "Total chatbots",
    value: "3",
    delta: { label: "+1 this month", spokenLabel: "up 1 this month", isPositive: true },
  },
  {
    key: "conversations",
    label: "Conversations this month",
    value: "641",
    delta: { label: "+18.2%", spokenLabel: "up 18.2%", isPositive: true },
  },
  {
    key: "responseTime",
    label: "Avg. response time",
    value: "1.2s",
    delta: { label: "-0.4s faster", spokenLabel: "0.4 seconds faster", isPositive: true },
  },
  {
    key: "documents",
    label: "Documents uploaded",
    value: "14",
    delta: { label: "+3 this month", spokenLabel: "up 3 this month", isPositive: true },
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

function minutesBefore(now: Date, minutes: number): string {
  return new Date(now.getTime() - minutes * 60_000).toISOString();
}

export function createMockActivity(now: Date): ActivityItem[] {
  return [
    {
      id: "activity-1",
      question: "What are your opening hours?",
      chatbotId: "reception-bot",
      chatbotName: "Reception Bot",
      occurredAt: minutesBefore(now, 2),
    },
    {
      id: "activity-2",
      question: "Do you accept Delta Dental?",
      chatbotId: "faq-assistant",
      chatbotName: "FAQ Assistant",
      occurredAt: minutesBefore(now, 14),
    },
    {
      id: "activity-3",
      question: "How do I book an emergency appointment?",
      chatbotId: "reception-bot",
      chatbotName: "Reception Bot",
      occurredAt: minutesBefore(now, 60),
    },
    {
      id: "activity-4",
      question: "Is teeth whitening covered by insurance?",
      chatbotId: "faq-assistant",
      chatbotName: "FAQ Assistant",
      occurredAt: minutesBefore(now, 120),
    },
  ];
}

export function createMockNotifications(now: Date): Notification[] {
  return [
    {
      id: "notification-1",
      title: "Reception Bot answered 50 conversations today",
      occurredAt: minutesBefore(now, 25),
      isRead: false,
    },
    {
      id: "notification-2",
      title: "Document 'Insurance FAQ.pdf' finished processing",
      occurredAt: minutesBefore(now, 180),
      isRead: false,
    },
    {
      id: "notification-3",
      title: "Your Starter plan renews in 5 days",
      occurredAt: minutesBefore(now, 60 * 24),
      isRead: true,
    },
  ];
}
