import { Bell, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CurrentDate } from "@/components/layout/CurrentDate";
import { MobileNavButton } from "@/components/layout/MobileNavButton";
import { SearchButton } from "@/components/layout/SearchButton";
import { TopbarTitle } from "@/components/layout/TopbarTitle";
import { UserAvatar } from "@/components/layout/UserAvatar";
import type { CurrentUser } from "@/types/dashboard";

interface TopbarProps {
  user: CurrentUser;
}

export function Topbar({ user }: TopbarProps) {
  return (
    <header className="sticky top-0 z-5 flex h-16 shrink-0 items-center gap-2 border-b bg-card px-4 md:gap-4 md:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <MobileNavButton />
        <div className="min-w-0">
          <CurrentDate />
          <TopbarTitle />
        </div>
      </div>
      <SearchButton />
      <div className="flex items-center justify-end gap-2 md:flex-1">
        <Button variant="ghost" className="relative size-10" aria-label="Notifications (unread)">
          <Bell className="size-5" aria-hidden />
          <span className="absolute top-2 right-2 size-2 rounded-full bg-primary ring-2 ring-card" />
        </Button>
        <Separator orientation="vertical" className="my-auto h-6" />
        <Button variant="ghost" className="h-10 px-1" aria-label="User menu">
          <UserAvatar initials={user.initials} />
          <ChevronDown className="text-muted-foreground" aria-hidden />
        </Button>
      </div>
    </header>
  );
}
