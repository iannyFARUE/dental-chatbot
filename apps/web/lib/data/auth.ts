import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { apiClient } from "@/lib/api-client";
import { createClient } from "@/lib/supabase-server";
import type { components } from "@/types/api";

type MeResponse = components["schemas"]["UserResponse"];

/** The verified user's access token for FastAPI. Redirects to login if nobody is signed in. */
export async function requireAccessToken(): Promise<string> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  // Safe after getUser(), which has just verified this session. FastAPI checks the token again.
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) redirect("/auth/login");
  return session.access_token;
}

/** Cached per request, so the layout and page share one call. */
export const getMe = cache(async (): Promise<MeResponse> => {
  const token = await requireAccessToken();
  return apiClient<MeResponse>("/api/v1/auth/me", { token });
});
