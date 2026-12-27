"use client";

import { useClientValue } from "@/hooks/use-client-value";

interface GreetingProps {
  name: string;
}

function getPartOfDay(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "evening";
}

export function Greeting({ name }: GreetingProps) {
  const partOfDay = useClientValue(getPartOfDay);

  return (
    <p className="h-5 truncate text-sm text-muted-foreground">
      {partOfDay && `Good ${partOfDay}, ${name}`}
    </p>
  );
}
