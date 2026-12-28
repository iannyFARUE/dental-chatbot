"use server";

import { redirect } from "next/navigation";
import { ApiError, apiClient } from "@/lib/api-client";
import { requireAccessToken } from "@/lib/data/auth";
import { createClient } from "@/lib/supabase-server";
import {
  acceptInviteSchema,
  inviteSchema,
  signInSchema,
  signUpSchema,
  type AcceptInviteValues,
  type InviteValues,
  type SignInValues,
  type SignUpValues,
} from "@/lib/validations/auth";
import type { ActionResult } from "@/types/actions";
import type { components } from "@/types/api";

const GENERIC_ERROR = "Something went wrong. Please try again.";
const INVALID_INPUT = "Check the form and try again.";
const RATE_LIMITED = "Too many attempts. Please wait a few minutes and try again.";

const fail = (error: string): ActionResult<never> => ({ success: false, data: null, error });

// redirect() works by throwing, so it always stays outside try/catch.

export async function signUp(values: SignUpValues): Promise<ActionResult> {
  const parsed = signUpSchema.safeParse(values);
  if (!parsed.success) return fail(INVALID_INPUT);
  const { email, password, fullName, orgName } = parsed.data;

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, org_name: orgName } },
  });

  // Supabase can report an existing account. Show the same screen, so nobody can test which emails exist.
  if (error && error.code !== "user_already_exists") {
    if (error.code === "weak_password") return fail("Choose a stronger password.");
    return fail(error.status === 429 ? RATE_LIMITED : GENERIC_ERROR);
  }
  redirect("/auth/verify-email");
}

export async function signIn(values: SignInValues): Promise<ActionResult> {
  const parsed = signInSchema.safeParse(values);
  if (!parsed.success) return fail(INVALID_INPUT);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.code === "email_not_confirmed") return fail("Please verify your email first");
    if (error.code === "invalid_credentials") return fail("Incorrect email or password");
    return fail(error.status === 429 ? RATE_LIMITED : GENERIC_ERROR);
  }
  redirect("/dashboard");
}

export async function signOut(): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) return fail("Couldn't sign you out. Please try again.");
  redirect("/auth/login");
}

export async function inviteMember(values: InviteValues): Promise<ActionResult> {
  const parsed = inviteSchema.safeParse(values);
  if (!parsed.success) return fail(INVALID_INPUT);

  const token = await requireAccessToken();
  try {
    await apiClient("/api/v1/auth/invite", { method: "POST", token, body: JSON.stringify(parsed.data) });
    return { success: true, data: null, error: null };
  } catch (error) {
    return fail(error instanceof ApiError ? error.message : GENERIC_ERROR);
  }
}

export async function acceptInvite(values: AcceptInviteValues): Promise<ActionResult> {
  const parsed = acceptInviteSchema.safeParse(values);
  if (!parsed.success) return fail(INVALID_INPUT);
  const { token, fullName, password } = parsed.data;

  let email: string;
  try {
    const member = await apiClient<components["schemas"]["AcceptInviteResponse"]>("/api/v1/auth/accept-invite", {
      method: "POST",
      body: JSON.stringify({ token, full_name: fullName, password }),
    });
    email = member.email;
  } catch (error) {
    return fail(error instanceof ApiError ? error.message : GENERIC_ERROR);
  }
  return signIn({ email, password });
}
