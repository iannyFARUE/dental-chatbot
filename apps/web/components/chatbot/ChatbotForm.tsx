"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { createChatbot, updateChatbot } from "@/actions/chatbots";
import { FormField } from "@/components/auth/FormField";
import { PlanLimitBanner } from "@/components/chatbot/PlanLimitBanner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { runAction } from "@/lib/run-action";
import {
  createChatbotSchema,
  updateChatbotSchema,
  type CreateChatbotValues,
  type UpdateChatbotValues,
} from "@/lib/validations/chatbot";
import type { ChatbotDetails } from "@/types/chatbot";

const LANGUAGES: Record<ChatbotDetails["language"], string> = { en: "English", es: "Spanish", fr: "French" };

/** With a chatbot, edits all its settings. Without one, creates it from just a name. */
export function ChatbotForm({ chatbot }: { chatbot?: ChatbotDetails }) {
  return chatbot ? <EditForm chatbot={chatbot} /> : <CreateForm />;
}

function CreateForm() {
  const [limitMessage, setLimitMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateChatbotValues>({ resolver: zodResolver(createChatbotSchema), defaultValues: { name: "" } });

  async function onSubmit(values: CreateChatbotValues) {
    setLimitMessage(null);
    const result = await runAction(() => createChatbot(values));
    if (!result || result.success) return; // success redirects
    if (result.code === "plan_limit_reached") setLimitMessage(result.error);
    else toast.error(result.error);
  }

  return (
    <form method="post" noValidate onSubmit={handleSubmit(onSubmit)} className="flex max-w-md flex-col gap-4">
      {limitMessage && (
        <PlanLimitBanner message={limitMessage} suggestion="Delete a chatbot you no longer need to make room." />
      )}
      <FormField
        id="name"
        label="Name"
        placeholder="Reception Bot"
        autoComplete="off"
        error={errors.name?.message}
        {...register("name")}
      />
      <SubmitButton isSubmitting={isSubmitting} label="Create chatbot" pendingLabel="Creating…" />
    </form>
  );
}

function EditForm({ chatbot }: { chatbot: ChatbotDetails }) {
  const { id, name, welcomeMessage, primaryColor, language } = chatbot;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UpdateChatbotValues>({
    resolver: zodResolver(updateChatbotSchema),
    defaultValues: { name, welcomeMessage, primaryColor, language },
  });

  async function onSubmit(values: UpdateChatbotValues) {
    const result = await runAction(() => updateChatbot(id, values));
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    reset(values);
    toast.success("Settings saved");
  }

  return (
    <form method="post" noValidate onSubmit={handleSubmit(onSubmit)} className="flex max-w-md flex-col gap-4">
      <FormField id="name" label="Name" autoComplete="off" error={errors.name?.message} {...register("name")} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="welcomeMessage">Welcome message</Label>
        <Textarea
          id="welcomeMessage"
          aria-invalid={errors.welcomeMessage ? true : undefined}
          aria-describedby="welcomeMessage-message"
          {...register("welcomeMessage")}
        />
        <p
          id="welcomeMessage-message"
          className={errors.welcomeMessage ? "text-sm text-destructive" : "text-sm text-muted-foreground"}
        >
          {errors.welcomeMessage?.message ?? "The first thing patients see when they open the chat."}
        </p>
      </div>
      <FormField
        id="primaryColor"
        label="Color"
        type="color"
        className="h-10 w-20 cursor-pointer p-1"
        error={errors.primaryColor?.message}
        {...register("primaryColor")}
      />
      <div className="flex flex-col gap-2">
        <Label htmlFor="language">Language</Label>
        <select
          id="language"
          className="h-10 rounded-lg border border-input bg-transparent px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
          {...register("language")}
        >
          {Object.entries(LANGUAGES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <SubmitButton isSubmitting={isSubmitting} label="Save changes" pendingLabel="Saving…" />
    </form>
  );
}

interface SubmitButtonProps {
  isSubmitting: boolean;
  label: string;
  pendingLabel: string;
}

function SubmitButton({ isSubmitting, label, pendingLabel }: SubmitButtonProps) {
  return (
    <Button type="submit" className="h-10 w-full px-4 sm:w-auto sm:self-start" disabled={isSubmitting}>
      {isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
      {isSubmitting ? pendingLabel : label}
    </Button>
  );
}
