import { ChevronDown } from "lucide-react";
import { LandingSection } from "@/components/landing/LandingSection";

const QUESTIONS = [
  {
    question: "Do I need technical skills?",
    answer: "No. If you can attach a file to an email, you can set it up.",
  },
  {
    question: "What files can I upload?",
    answer:
      "PDF, Word (DOCX) and text files, up to 10 MB each. Scanned pages without real text aren't supported yet.",
  },
  {
    question: "What if it doesn't know the answer?",
    answer: "It says so, and suggests contacting your clinic.",
  },
  {
    question: "Can it book appointments?",
    answer: "Not yet. It can tell patients how to book with you.",
  },
  {
    question: "Will it replace my front desk?",
    answer: "No. It handles the repeat questions, so your team has more time for the patients in front of them.",
  },
  {
    question: "How much does it cost?",
    answer: "It's free to start. Paid plans for larger clinics are coming.",
  },
];

export function Faq() {
  return (
    <LandingSection id="faq" title="Frequently asked questions" className="border-t bg-card">
      <div className="mt-8 max-w-2xl divide-y border-y">
        {QUESTIONS.map(({ question, answer }) => (
          <details key={question} className="group">
            <summary className="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
              {question}
              <ChevronDown
                className="size-5 shrink-0 text-slate-500 group-open:rotate-180 motion-safe:transition-transform"
                aria-hidden
              />
            </summary>
            <p className="pb-5 text-slate-600">{answer}</p>
          </details>
        ))}
      </div>
    </LandingSection>
  );
}
