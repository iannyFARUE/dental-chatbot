import { LandingSection } from "@/components/landing/LandingSection";

export function Problem() {
  return (
    <LandingSection id="problem" title="The same questions, all day long" className="border-y bg-card">
      <p className="mt-4 max-w-2xl text-lg text-slate-600">
        Opening hours. Insurance. Prices. Emergency appointments. The answers are already in your documents, but
        patients can&apos;t find them, so they call, and your front desk answers the same questions again.
      </p>
    </LandingSection>
  );
}
