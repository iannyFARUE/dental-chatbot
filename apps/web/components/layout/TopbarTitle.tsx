"use client";

import { usePathname } from "next/navigation";
import { isNavItemActive, MAIN_NAV } from "@/lib/navigation";

export function TopbarTitle() {
  const pathname = usePathname();
  const activeItem = MAIN_NAV.find((item) => isNavItemActive(item, pathname));

  return <p className="truncate font-semibold">{activeItem?.title}</p>;
}
