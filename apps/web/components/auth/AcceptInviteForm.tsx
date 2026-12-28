"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { acceptInvite } from "@/actions/auth";
import { FormError } from "@/components/auth/FormError";
import { FormField } from "@/components/auth/FormField";
import { Button } from "@/components/ui/button";
import { acceptInviteSchema, type AcceptInviteValues } from "@/lib/validations/auth";

export function AcceptInviteForm({ token }: { token: string }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AcceptInviteValues>({
    resolver: zodResolver(acceptInviteSchema),
    defaultValues: { token, fullName: "", password: "" },
  });

  async function onSubmit(values: AcceptInviteValues) {
    const result = await acceptInvite(values);
    if (result && !result.success) setError("root", { message: result.error });
  }

  return (
    <form method="post" noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <FormError message={errors.root?.message} />
      <FormField
        id="fullName"
        label="Your name"
        autoComplete="name"
        error={errors.fullName?.message}
        {...register("fullName")}
      />
      <FormField
        id="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters, with upper and lower case letters and a number"
        error={errors.password?.message}
        {...register("password")}
      />
      <Button type="submit" className="h-10 w-full" disabled={isSubmitting}>
        {isSubmitting ? "Joining…" : "Join clinic"}
      </Button>
    </form>
  );
}
