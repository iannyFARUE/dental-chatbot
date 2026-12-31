interface PlanLimitBannerProps {
  message: string; // from the API, which owns the limits
  suggestion: string;
}

export function PlanLimitBanner({ message, suggestion }: PlanLimitBannerProps) {
  return (
    <div role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <p className="font-medium">{message}</p>
      <p>{suggestion}</p>
    </div>
  );
}
