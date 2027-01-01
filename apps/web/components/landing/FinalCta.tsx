import { CreateAccountButton } from "@/components/landing/CreateAccountButton";

export function FinalCta() {
  return (
    <section aria-labelledby="final-cta-heading" className="bg-slate-900 text-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-4 py-16 text-center sm:px-6 sm:py-24">
        <h2 id="final-cta-heading" className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Give your front desk a break
        </h2>
        <CreateAccountButton className="focus-visible:ring-white/70" />
      </div>
    </section>
  );
}
