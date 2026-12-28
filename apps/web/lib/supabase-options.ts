import type { CookieOptionsWithName } from "@supabase/ssr";

/** httpOnly keeps the access and refresh tokens out of reach of browser JavaScript. */
export const SUPABASE_COOKIE_OPTIONS: CookieOptionsWithName = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};
