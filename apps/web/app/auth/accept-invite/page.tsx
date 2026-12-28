import { Suspense } from "react";
import type { Metadata } from "next";
import { AcceptInviteForm } from "@/components/auth/AcceptInviteForm";
import { AuthCard } from "@/components/auth/AuthCard";
import { FormError } from "@/components/auth/FormError";
import { Skeleton } from "@/components/ui/skeleton";

// The URL holds the invite token, so never send it to other sites.
export const metadata: Metadata = { title: "Accept your invite", referrer: "no-referrer" };

export default function AcceptInvitePage({ searchParams }: PageProps<"/auth/accept-invite">) {
  return (
    <AuthCard title="Join your clinic" description="Add your name and choose a password to accept your invite.">
      <Suspense fallback={<Skeleton className="h-56 w-full" />}>
        <InviteFormFromUrl searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function InviteFormFromUrl({ searchParams }: Pick<PageProps<"/auth/accept-invite">, "searchParams">) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !token) {
    return <FormError message="This invite link is incomplete. Open the link in your email again." />;
  }
  return <AcceptInviteForm token={token} />;
}
