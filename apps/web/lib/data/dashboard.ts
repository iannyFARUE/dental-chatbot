import {
  MOCK_CHATBOTS,
  MOCK_CURRENT_USER,
  MOCK_DASHBOARD_STATS,
  MOCK_ORGANISATION,
} from "@/lib/mock/dashboard";
import type { Chatbot, CurrentUser, DashboardStat, Organisation } from "@/types/dashboard";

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
