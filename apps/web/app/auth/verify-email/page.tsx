import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";

export const metadata: Metadata = { title: "Check your inbox" };

export default function VerifyEmailPage() {
  return (
    <AuthCard
      title="Check your inbox"
      description="We've sent you an email with a link to verify your address. Open it to finish setting up your account."
    >
      <p className="text-sm text-muted-foreground">
        Can&apos;t find it? Check your spam folder. If you already have an account,{" "}
        <Link href="/auth/login" className="font-medium text-primary hover:underline">
          log in
        </Link>{" "}
        instead.
      </p>
    </AuthCard>
  );
}
