import { Suspense } from "react";
import { ChevronDown } from "lucide-react";
import { CommandMenu } from "@/components/layout/CommandMenu";
import { CurrentDate } from "@/components/layout/CurrentDate";
import { MobileNavButton } from "@/components/layout/MobileNavButton";
import { NotificationsMenu } from "@/components/layout/NotificationsMenu";
import { SearchButton } from "@/components/layout/SearchButton";
import { TopbarTitle } from "@/components/layout/TopbarTitle";
import { UserAvatar } from "@/components/layout/UserAvatar";
import { UserMenu } from "@/components/layout/UserMenu";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { getChatbots, getNotifications } from "@/lib/data/dashboard";
import { canUpgrade } from "@/lib/plans";
import type { CurrentUser, Organisation } from "@/types/dashboard";

interface TopbarProps {
  user: CurrentUser;
  organisation: Organisation;
}

export function Topbar({ user, organisation }: TopbarProps) {
  return (
    <header className="sticky top-0 z-5 flex h-16 shrink-0 items-center gap-2 border-b bg-card px-4 md:gap-4 md:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <MobileNavButton />
        <div className="min-w-0">
          <CurrentDate />
          <TopbarTitle />
        </div>
      </div>
      <Suspense fallback={<SearchButton />}>
        <SearchPalette showUpgrade={canUpgrade(organisation.planTier)} />
      </Suspense>
      <div className="flex items-center justify-end gap-2 md:flex-1">
        <Suspense fallback={<div className="size-10" />}>
          <Notifications />
        </Suspense>
        <Separator orientation="vertical" className="my-auto h-6" />
        <UserMenu user={user} organisationName={organisation.name}>
          <Button variant="ghost" className="h-10 px-1" aria-label="User menu">
            <UserAvatar initials={user.initials} />
            <ChevronDown className="text-muted-foreground" aria-hidden />
          </Button>
        </UserMenu>
      </div>
    </header>
  );
}

async function SearchPalette({ showUpgrade }: { showUpgrade: boolean }) {
  const chatbots = await getChatbots();
  return <CommandMenu chatbots={chatbots.map(({ id, name }) => ({ id, name }))} showUpgrade={showUpgrade} />;
}

async function Notifications() {
  return <NotificationsMenu notifications={await getNotifications()} />;
}
