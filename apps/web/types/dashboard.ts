export interface CurrentUser {
  id: string;
  name: string;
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
