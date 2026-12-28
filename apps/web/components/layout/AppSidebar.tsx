"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, Sparkles } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { SidebarPlanCard } from "@/components/layout/SidebarPlanCard";
import { SidebarUserBlock } from "@/components/layout/SidebarUserBlock";
import { APP_NAME } from "@/lib/constants";
import { isNavItemActive, MAIN_NAV } from "@/lib/navigation";
import type { CurrentUser, Organisation } from "@/types/dashboard";

interface AppSidebarProps {
  user: CurrentUser;
  organisation: Organisation;
}

export function AppSidebar({ user, organisation }: AppSidebarProps) {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 flex-row items-center border-b border-sidebar-border">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Sparkles className="size-4" aria-hidden />
        </span>
        <span className="truncate text-base font-semibold text-white group-data-[collapsible=icon]:hidden">
          {APP_NAME}
        </span>
        <CollapseButton />
      </SidebarHeader>
      <SidebarContent>
        <SidebarNav />
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarPlanCard planTier={organisation.planTier} />
        <SidebarUserBlock user={user} organisationName={organisation.name} />
      </SidebarFooter>
    </Sidebar>
  );
}

/** Desktop only: tablets are always icon-only and mobile uses the sheet. */
function CollapseButton() {
  const { open, toggleSidebar } = useSidebar();

  return (
    <button
      type="button"
      onClick={toggleSidebar}
      aria-label={open ? "Collapse sidebar" : "Expand sidebar"}
      aria-expanded={open}
      className="ml-auto hidden size-7 shrink-0 items-center justify-center rounded-md outline-hidden ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 group-data-[collapsible=icon]:absolute group-data-[collapsible=icon]:top-13 group-data-[collapsible=icon]:-right-3 group-data-[collapsible=icon]:size-6 group-data-[collapsible=icon]:rounded-full group-data-[collapsible=icon]:border group-data-[collapsible=icon]:border-slate-700 group-data-[collapsible=icon]:bg-sidebar lg:flex"
    >
      <ChevronLeft className="size-4 group-data-[collapsible=icon]:rotate-180" aria-hidden />
    </button>
  );
}

function SidebarNav() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="uppercase tracking-widest">Workspace</SidebarGroupLabel>
      <SidebarGroupContent>
        <nav aria-label="Main">
          <SidebarMenu className="gap-1">
            {MAIN_NAV.map((item) => {
              const isActive = isNavItemActive(item, pathname);
              return (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive}
                    tooltip={item.title}
                    className="relative h-10 before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-sidebar-primary before:opacity-0 before:transition-opacity data-active:before:opacity-100 motion-reduce:before:transition-none"
                  >
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setOpenMobile(false)}
                    >
                      <item.icon aria-hidden />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </nav>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
