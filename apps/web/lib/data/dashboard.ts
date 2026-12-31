import { getMe } from "@/lib/data/auth";
import { getChatbots } from "@/lib/data/chatbots";
import { getInitials, getShortName } from "@/lib/names";
import { formatNumber } from "@/lib/utils";
import type {
  ActivityItem,
  CurrentUser,
  DashboardStat,
  Notification,
  Organisation,
} from "@/types/dashboard";

const NO_DATA = "—";

export async function getCurrentUser(): Promise<CurrentUser> {
  const me = await getMe();
  const name = me.full_name?.trim() || me.email;
  return {
    id: me.id,
    name,
    shortName: getShortName(name),
    email: me.email,
    initials: getInitials(name),
    role: me.role,
  };
}

export async function getOrganisation(): Promise<Organisation> {
  const { org } = await getMe();
  return { id: org.id, name: org.name, planTier: org.plan_tier };
}

/** Conversations and response time have no data until the chat widget (slice 04). */
export async function getDashboardStats(): Promise<DashboardStat[]> {
  const chatbots = await getChatbots();
  const documentCount = chatbots.reduce((total, chatbot) => total + chatbot.documentCount, 0);
  return [
    { key: "chatbots", label: "Total chatbots", value: formatNumber(chatbots.length) },
    { key: "conversations", label: "Conversations this month", value: NO_DATA },
    { key: "responseTime", label: "Avg. response time", value: NO_DATA },
    { key: "documents", label: "Documents uploaded", value: formatNumber(documentCount) },
  ];
}

/** Newest first. Empty until the chat widget (slice 04) records conversations. */
export async function getRecentActivity(): Promise<ActivityItem[]> {
  return [];
}

/** Empty until something creates notifications. */
export async function getNotifications(): Promise<Notification[]> {
  return [];
}
