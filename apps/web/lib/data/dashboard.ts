import { connection } from "next/server";
import { getMe } from "@/lib/data/auth";
import {
  createMockActivity,
  createMockNotifications,
  MOCK_CHATBOTS,
  MOCK_DASHBOARD_STATS,
} from "@/lib/mock/dashboard";
import { getInitials, getShortName } from "@/lib/names";
import type {
  ActivityItem,
  Chatbot,
  CurrentUser,
  DashboardStat,
  Notification,
  Organisation,
} from "@/types/dashboard";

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

// Everything below is mock-backed for now. The signatures match the future Supabase reads.

export async function getDashboardStats(): Promise<DashboardStat[]> {
  return MOCK_DASHBOARD_STATS;
}

export async function getChatbots(): Promise<Chatbot[]> {
  return MOCK_CHATBOTS;
}

// The time-based mocks wait for a request, so "2 min ago" isn't fixed at build time.

/** Newest first. */
export async function getRecentActivity(limit = 5): Promise<ActivityItem[]> {
  await connection();
  return createMockActivity(new Date()).slice(0, limit);
}

export async function getNotifications(): Promise<Notification[]> {
  await connection();
  return createMockNotifications(new Date());
}
