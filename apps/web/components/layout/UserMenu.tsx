"use client";

import { useTransition, type ReactNode } from "react";
import Link from "next/link";
import { Building2, CreditCard, LogOut, User, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { signOut } from "@/actions/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

function SignOutItem() {
  const [isPending, startTransition] = useTransition();

  function handleSelect(event: Event) {
    event.preventDefault(); // keeps the menu open while signing out
    startTransition(async () => {
      const result = await signOut();
      if (result && !result.success) toast.error(result.error);
    });
  }

  return (
    <DropdownMenuItem className="min-h-10 gap-2" disabled={isPending} onSelect={handleSelect}>
      <LogOut aria-hidden />
      {isPending ? "Signing out…" : "Sign out"}
    </DropdownMenuItem>
  );
}
