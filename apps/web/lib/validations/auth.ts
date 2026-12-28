import { z } from "zod";

// Same rules as the Supabase password policy, which is the source of truth.
const password = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(72, "Use 72 characters or fewer")
  .regex(/[a-z]/, "Add a lowercase letter")
  .regex(/[A-Z]/, "Add an uppercase letter")
  .regex(/[0-9]/, "Add a number");

const fullName = z.string().trim().min(1, "Enter your name").max(100, "Use 100 characters or fewer");
const email = z.email("Enter a valid email address");

export const signUpSchema = z.object({
  fullName,
  orgName: z.string().trim().min(1, "Enter your clinic's name").max(100, "Use 100 characters or fewer"),
  email,
  password,
});

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

export const inviteSchema = z.object({ email });

export const acceptInviteSchema = z.object({
  token: z.string().min(1),
  fullName,
  password,
});

export type SignUpValues = z.infer<typeof signUpSchema>;
export type SignInValues = z.infer<typeof signInSchema>;
export type InviteValues = z.infer<typeof inviteSchema>;
export type AcceptInviteValues = z.infer<typeof acceptInviteSchema>;
