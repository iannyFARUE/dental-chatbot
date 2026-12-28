import { useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Open state for menus and dialogs in the dashboard shell. The shell stays mounted across
 * navigations, so this closes them on every route change, including browser back and forward.
 */
export function useMenuOpen(): [boolean, (open: boolean) => void] {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  return [open, setOpen];
}
