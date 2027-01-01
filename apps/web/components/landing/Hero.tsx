import { CreateAccountButton } from "@/components/landing/CreateAccountButton";
import { EarlyAccessNote } from "@/components/landing/EarlyAccessNote";
import { ExampleChat } from "@/components/landing/ExampleChat";
import { Button } from "@/components/ui/button";
import { APP_NAME, LANDING_HEADLINE } from "@/lib/constants";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-2 lg:py-24"
    >
      <div className="flex max-w-2xl flex-col items-start gap-6">
        <EarlyAccessNote />
        <h1 id="hero-heading" className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {LANDING_HEADLINE}
        </h1>
        <p className="text-lg text-slate-600">
          {APP_NAME} is an AI chatbot for your clinic&apos;s website. Upload your FAQs, policies and price list, and it
          answers patients from your own documents.
        </p>
        <div className="flex flex-wrap gap-3">
          <CreateAccountButton />
          <Button asChild variant="outline" className="h-11 px-5 text-base">
            <a href="#how-it-works">See how it works</a>
          </Button>
        </div>
        <p className="text-sm text-slate-600">Free to start. No credit card needed.</p>
      </div>
      <ExampleChat />
    </section>
  );
}
