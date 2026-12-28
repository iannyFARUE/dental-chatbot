"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { inviteMember } from "@/actions/auth";
import { FormError } from "@/components/auth/FormError";
import { FormField } from "@/components/auth/FormField";
import { Button } from "@/components/ui/button";
import { inviteSchema, type InviteValues } from "@/lib/validations/auth";

export function InviteForm() {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<InviteValues>({ resolver: zodResolver(inviteSchema), defaultValues: { email: "" } });

  async function onSubmit(values: InviteValues) {
    const result = await inviteMember(values);
    if (!result.success) {
      setError("root", { message: result.error });
      return;
    }
    reset();
    toast.success(`Invite sent to ${values.email}`);
  }

  return (
    <form method="post" noValidate onSubmit={handleSubmit(onSubmit)} className="flex max-w-md flex-col gap-4">
      <FormError message={errors.root?.message} />
      <FormField
        id="inviteEmail"
        label="Email"
        type="email"
        autoComplete="off"
        error={errors.email?.message}
        {...register("email")}
      />
      <Button type="submit" className="h-10 w-full px-4 sm:w-auto sm:self-start" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send invite"}
      </Button>
    </form>
  );
}
