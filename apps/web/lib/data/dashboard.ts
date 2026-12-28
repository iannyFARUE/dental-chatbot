import { connection } from "next/server";
import {
  createMockActivity,
  createMockNotifications,
  MOCK_CHATBOTS,
  MOCK_CURRENT_USER,
  MOCK_DASHBOARD_STATS,
  MOCK_ORGANISATION,
} from "@/lib/mock/dashboard";
import type {
  ActivityItem,
  Chatbot,
  CurrentUser,
  DashboardStat,
  Notification,
  Organisation,
} from "@/types/dashboard";

// Mock-backed for now. The signatures match the future Supabase reads.

export async function getCurrentUser(): Promise<CurrentUser> {
  return MOCK_CURRENT_USER;
}

export async function getOrganisation(): Promise<Organisation> {
  return MOCK_ORGANISATION;
}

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
