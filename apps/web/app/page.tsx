import type { Metadata } from "next";
import { Faq } from "@/components/landing/Faq";
import { Features } from "@/components/landing/Features";
import { FinalCta } from "@/components/landing/FinalCta";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { Problem } from "@/components/landing/Problem";
import { Safety } from "@/components/landing/Safety";
import { SkipLink } from "@/components/layout/SkipLink";
import { APP_DESCRIPTION, APP_NAME } from "@/lib/constants";

const TITLE = `${APP_NAME}: AI chatbot for dental clinics`;

export const metadata: Metadata = {
  title: TITLE,
  openGraph: { type: "website", url: "/", siteName: APP_NAME, title: TITLE, description: APP_DESCRIPTION },
};

export default function LandingPage() {
  return (
    <>
      <SkipLink />
      <LandingHeader />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Hero />
        <Problem />
        <HowItWorks />
        <Features />
        <Safety />
        <Faq />
        <FinalCta />
      </main>
      <LandingFooter />
    </>
  );
}
