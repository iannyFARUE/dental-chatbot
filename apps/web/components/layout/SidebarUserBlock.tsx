import { Ellipsis } from "lucide-react";
import { UserAvatar } from "@/components/layout/UserAvatar";
import type { CurrentUser } from "@/types/dashboard";

interface SidebarUserBlockProps {
  user: CurrentUser;
  organisationName: string;
}

export function SidebarUserBlock({ user, organisationName }: SidebarUserBlockProps) {
  return (
    <div className="flex items-center gap-2 py-1">
      <UserAvatar initials={user.initials} />
      <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
        <p className="truncate text-sm font-medium text-white">{organisationName}</p>
        <p className="truncate text-xs text-slate-400">{user.name}</p>
      </div>
      <button
        type="button"
        aria-label="User menu"
        className="flex size-8 shrink-0 items-center justify-center rounded-md outline-hidden ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 group-data-[collapsible=icon]:hidden"
      >
        <Ellipsis className="size-4" aria-hidden />
      </button>
    </div>
  );
}
