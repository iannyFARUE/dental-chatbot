import type { CurrentUser, Organisation } from "@/types/dashboard";

export const MOCK_CURRENT_USER: CurrentUser = {
  id: "user-1",
  name: "Dr. Sarah Chen",
  initials: "SC",
};

export const MOCK_ORGANISATION: Organisation = {
  id: "org-1",
  name: "Bright Smile Dental Group",
  plan: { name: "Starter", pricePerMonth: 49 },
};
