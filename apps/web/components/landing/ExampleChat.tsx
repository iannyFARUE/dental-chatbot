import { FileText } from "lucide-react";

const EXCHANGES = [
  {
    question: "Do you accept Delta Dental?",
    answer: "Yes, we accept Delta Dental PPO plans. Bring your insurance card to your first visit.",
    source: "insurance.pdf",
  },
  {
    question: "Are you open on Saturdays?",
    answer: "Yes, from 9 am to 1 pm.",
    source: "opening-hours.pdf",
  },
];

export function ExampleChat() {
  return (
    <figure className="mx-auto w-full max-w-md overflow-hidden rounded-2xl border bg-card shadow-lg lg:mr-0">
      <figcaption className="border-b px-5 py-4 text-sm font-semibold">Example conversation</figcaption>
      <div className="flex flex-col gap-4 p-5 text-sm leading-relaxed">
        {EXCHANGES.map(({ question, answer, source }) => (
          <div key={question} className="flex flex-col gap-4">
            <p className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-primary-foreground">
              <span className="sr-only">Patient: </span>
              {question}
            </p>
            <div className="flex max-w-[85%] flex-col gap-1.5 self-start">
              <p className="rounded-2xl rounded-bl-sm bg-muted px-4 py-2.5">
                <span className="sr-only">Bot: </span>
                {answer}
              </p>
              <p className="flex items-center gap-1.5 px-1 text-xs text-slate-600">
                <FileText className="size-3.5 shrink-0" aria-hidden />
                From {source}
              </p>
            </div>
          </div>
        ))}
      </div>
    </figure>
  );
}
