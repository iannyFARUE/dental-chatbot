import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Greeting } from "@/components/dashboard/Greeting";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/data/dashboard";

export function DashboardHeader() {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <Suspense fallback={<div className="h-5" />}>
          <UserGreeting />
        </Suspense>
        <h1 className="text-2xl font-semibold tracking-tight">Your clinic at a glance</h1>
      </div>
      <Button asChild className="h-10 w-full px-4 sm:w-auto">
        <Link href="/dashboard/chatbots/new">
          <Plus aria-hidden />
          Create chatbot
        </Link>
      </Button>
    </div>
  );
}

async function UserGreeting() {
  const user = await getCurrentUser();
  return <Greeting name={user.shortName} />;
}
