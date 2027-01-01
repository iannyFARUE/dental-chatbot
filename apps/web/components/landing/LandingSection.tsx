import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface LandingSectionProps {
  id: string;
  title: string;
  className?: string;
  children: ReactNode;
}

export function LandingSection({ id, title, className, children }: LandingSectionProps) {
  const headingId = `${id}-heading`;

  return (
    <section id={id} aria-labelledby={headingId} className={cn("scroll-mt-16", className)}>
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <h2 id={headingId} className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}
