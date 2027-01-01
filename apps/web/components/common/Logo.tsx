import { Sparkles } from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  nameClassName?: string;
}

export function Logo({ className, nameClassName }: LogoProps) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Sparkles className="size-4" aria-hidden />
      </span>
      <span className={cn("text-base font-semibold", nameClassName)}>{APP_NAME}</span>
    </span>
  );
}
