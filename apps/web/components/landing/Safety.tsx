import { CircleHelp, FolderLock, Siren, Stethoscope } from "lucide-react";
import { LandingSection } from "@/components/landing/LandingSection";

const SAFETY_POINTS = [
  {
    icon: CircleHelp,
    title: "It doesn't guess",
    text: "If your documents don't have the answer, it says so and suggests calling your clinic.",
  },
  {
    icon: Stethoscope,
    title: "It doesn't give medical advice",
    text: "No diagnoses and no medication advice.",
  },
  {
    icon: Siren,
    title: "It takes emergencies seriously",
    text: "It tells patients when to call 911 or go to the emergency room.",
  },
  {
    icon: FolderLock,
    title: "Your documents stay yours",
    text: "Each clinic's files are kept separate from every other clinic's.",
  },
];

export function Safety() {
  return (
    <LandingSection id="safety" title="Careful where it matters">
      <ul className="mt-10 grid gap-4 md:grid-cols-2">
        {SAFETY_POINTS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-4 rounded-xl border bg-card p-6 sm:p-8">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
              <Icon className="size-5" aria-hidden />
            </span>
            <div>
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-slate-600">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </LandingSection>
  );
}
