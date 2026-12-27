import { MOCK_CURRENT_USER, MOCK_ORGANISATION } from "@/lib/mock/dashboard";
import type { CurrentUser, Organisation } from "@/types/dashboard";

// Mock-backed for now. The signatures match the future Supabase reads.

export async function getCurrentUser(): Promise<CurrentUser> {
  return MOCK_CURRENT_USER;
}

export async function getOrganisation(): Promise<Organisation> {
  return MOCK_ORGANISATION;
}
