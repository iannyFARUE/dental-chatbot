export type PlanTier = "free" | "starter" | "pro" | "agency";

export interface Plan {
  name: string;
  pricePerMonth: number; // USD
}

export const PLANS: Record<PlanTier, Plan> = {
  free: { name: "Free", pricePerMonth: 0 },
  starter: { name: "Starter", pricePerMonth: 49 },
  pro: { name: "Pro", pricePerMonth: 129 },
  agency: { name: "Agency", pricePerMonth: 299 },
};

export const BILLING_HREF = "/dashboard/settings#billing";

/** Agency is the highest tier, so there's nothing to upgrade to. */
export function canUpgrade(tier: PlanTier): boolean {
  return tier !== "agency";
}
