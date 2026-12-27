import {
  BarChart3,
  Bot,
  FileText,
  LayoutDashboard,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

export const DASHBOARD_HREF = "/dashboard";

export const MAIN_NAV: NavItem[] = [
  { title: "Dashboard", href: DASHBOARD_HREF, icon: LayoutDashboard },
  { title: "Chatbots", href: "/dashboard/chatbots", icon: Bot },
  { title: "Documents", href: "/dashboard/documents", icon: FileText },
  { title: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { title: "Settings", href: "/dashboard/settings", icon: Settings },
];

/** Dashboard only matches exactly, because every other route is nested under it. */
export function isNavItemActive(item: NavItem, pathname: string): boolean {
  if (pathname === item.href) return true;
  return item.href !== DASHBOARD_HREF && pathname.startsWith(`${item.href}/`);
}
