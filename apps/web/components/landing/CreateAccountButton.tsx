import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CreateAccountButtonProps {
  className?: string;
}

export function CreateAccountButton({ className }: CreateAccountButtonProps) {
  return (
    <Button asChild className={cn("h-11 px-5 text-base", className)}>
      <Link href="/auth/signup">Create free account</Link>
    </Button>
  );
}
