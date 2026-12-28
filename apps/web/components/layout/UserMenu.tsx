"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Building2, CreditCard, LogOut, User, type LucideIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useMenuOpen } from "@/hooks/use-menu-open";
import { BILLING_HREF } from "@/lib/plans";
import type { CurrentUser } from "@/types/dashboard";

interface UserMenuProps {
  user: CurrentUser;
  organisationName: string;
  children: ReactNode; // the trigger button
  onNavigate?: () => void;
}

const MENU_LINKS: { title: string; href: string; icon: LucideIcon }[] = [
  { title: "Profile", href: "/dashboard/settings#profile", icon: User },
  { title: "Organisation", href: "/dashboard/settings#organisation", icon: Building2 },
  { title: "Billing", href: BILLING_HREF, icon: CreditCard },
];

export function UserMenu({ user, organisationName, children, onNavigate }: UserMenuProps) {
  const [open, setOpen] = useMenuOpen();

  return (
    // Not modal, so opening the search palette with the keyboard closes this menu.
    <DropdownMenu modal={false} open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="flex flex-col gap-0.5 font-normal">
          <span className="truncate text-sm font-medium text-foreground">{user.name}</span>
          <span className="truncate">{user.email}</span>
          <span className="truncate">{organisationName}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {MENU_LINKS.map(({ title, href, icon: Icon }) => (
          <DropdownMenuItem key={href} asChild className="min-h-10 gap-2" onSelect={onNavigate}>
            <Link href={href}>
              <Icon aria-hidden />
              {title}
            </Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <SignOutItem />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Placeholder until slice 01 adds the signOut action. It uses aria-disabled because a
 * `disabled` item can't be hovered or focused, so its tooltip would never show.
 */
function SignOutItem() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <DropdownMenuItem
          aria-disabled
          className="min-h-10 gap-2 opacity-50"
          onSelect={(event) => event.preventDefault()}
        >
          <LogOut aria-hidden />
          Sign out
        </DropdownMenuItem>
      </TooltipTrigger>
      <TooltipContent side="bottom">Available once auth ships</TooltipContent>
    </Tooltip>
  );
}
