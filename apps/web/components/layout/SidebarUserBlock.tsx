"use client";

import { Ellipsis } from "lucide-react";
import { UserAvatar } from "@/components/layout/UserAvatar";
import { UserMenu } from "@/components/layout/UserMenu";
import { useSidebar } from "@/components/ui/sidebar";
import type { CurrentUser } from "@/types/dashboard";

interface SidebarUserBlockProps {
  user: CurrentUser;
  organisationName: string;
}

export function SidebarUserBlock({ user, organisationName }: SidebarUserBlockProps) {
  const { setOpenMobile } = useSidebar();

  return (
    <div className="flex items-center gap-2 py-1">
      <UserAvatar initials={user.initials} />
      <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
        <p className="truncate text-sm font-medium text-white">{organisationName}</p>
        <p className="truncate text-xs text-slate-400">{user.name}</p>
      </div>
      <UserMenu user={user} organisationName={organisationName} onNavigate={() => setOpenMobile(false)}>
        <button
          type="button"
          aria-label="User menu"
          className="flex size-10 md:size-8 shrink-0 items-center justify-center rounded-md outline-hidden ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 group-data-[collapsible=icon]:hidden"
        >
          <Ellipsis className="size-4" aria-hidden />
        </button>
      </UserMenu>
    </div>
  );
}
