import { LandingSection } from "@/components/landing/LandingSection";

const STEPS = [
  {
    title: "Upload your documents",
    text: "FAQs, service menus and policies, as PDF, Word or text files.",
  },
  {
    title: "Try it yourself",
    text: "Ask the questions your patients ask, and see which document each answer came from.",
  },
  {
    title: "Add it to your website",
    text: "Copy one line of code, or send it to whoever manages your site.",
  },
];

export function HowItWorks() {
  return (
    <LandingSection id="how-it-works" title="Set up in three steps">
      <ol className="mt-10 grid gap-8 md:grid-cols-3">
        {STEPS.map(({ title, text }, index) => (
          <li key={title}>
            <span
              className="flex size-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700"
              aria-hidden
            >
              {index + 1}
            </span>
            <h3 className="mt-4 text-lg font-semibold">{title}</h3>
            <p className="mt-2 text-slate-600">{text}</p>
          </li>
        ))}
      </ol>
    </LandingSection>
  );
}
