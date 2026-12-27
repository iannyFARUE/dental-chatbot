import { useMediaQuery } from "@/hooks/use-media-query";

/** Used by the shadcn sidebar. */
export function useIsMobile(): boolean {
  return useMediaQuery("(max-width: 767px)");
}
