import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { FormError } from "@/components/auth/FormError";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage({ searchParams }: PageProps<"/auth/login">) {
  return (
    <AuthCard title="Log in" description="Welcome back. Log in to manage your chatbots.">
      <Suspense>
        <VerificationError searchParams={searchParams} />
      </Suspense>
      <LoginForm />
      <p className="text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link href="/auth/signup" className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </AuthCard>
  );
}

async function VerificationError({ searchParams }: Pick<PageProps<"/auth/login">, "searchParams">) {
  const { error } = await searchParams;
  if (error !== "verification_failed") return null;
  return (
    <FormError message="That verification link is invalid or has expired. If you've already verified your email, log in below." />
  );
}
