import { FileText, Languages, Moon, Users } from "lucide-react";
import { LandingSection } from "@/components/landing/LandingSection";

const FEATURES = [
  {
    icon: Moon,
    title: "Answers after hours",
    text: "Patients get answers in the evening and at weekends, when nobody can pick up.",
  },
  {
    icon: FileText,
    title: "Based on your documents",
    text: "It uses what you upload. Change a document, and the answers change with it.",
  },
  {
    icon: Languages,
    title: "Speaks their language",
    text: "Patients can ask in English, Spanish or French.",
  },
  {
    icon: Users,
    title: "Made for your team",
    text: "Invite your front desk, so everyone can keep the documents up to date.",
  },
];

export function Features() {
  return (
    <LandingSection id="features" title="What you get" className="border-y bg-card">
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="rounded-xl border p-6">
            <Icon className="size-6 text-primary" aria-hidden />
            <h3 className="mt-4 font-semibold">{title}</h3>
            <p className="mt-2 text-sm text-slate-600">{text}</p>
          </li>
        ))}
      </ul>
    </LandingSection>
  );
}
