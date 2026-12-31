"use client";

import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { deleteChatbot } from "@/actions/chatbots";
import { FormField } from "@/components/auth/FormField";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { runAction } from "@/lib/run-action";

interface DeleteChatbotDialogProps {
  chatbotId: string;
  chatbotName: string;
}

export function DeleteChatbotDialog({ chatbotId, chatbotName }: DeleteChatbotDialogProps) {
  const [open, setOpen] = useState(false);
  const [typedName, setTypedName] = useState("");
  const [isDeleting, startDeleting] = useTransition();
  const isConfirmed = typedName.trim() === chatbotName;

  function handleOpenChange(nextOpen: boolean) {
    if (isDeleting) return;
    setOpen(nextOpen);
    setTypedName("");
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isConfirmed) return;
    startDeleting(async () => {
      const result = await runAction(() => deleteChatbot(chatbotId));
      if (result && !result.success) toast.error(result.error); // success redirects
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="destructive" className="h-10 px-4">
          Delete chatbot
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Delete this chatbot?</DialogTitle>
            <DialogDescription className="wrap-anywhere">
              {chatbotName} and all of its documents will be permanently deleted.
            </DialogDescription>
          </DialogHeader>
          <FormField
            id="confirmName"
            label="Type the chatbot's name to confirm"
            autoComplete="off"
            value={typedName}
            onChange={(event) => setTypedName(event.target.value)}
          />
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" className="h-10" disabled={isDeleting}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" variant="destructive" className="h-10" disabled={!isConfirmed || isDeleting}>
              {isDeleting ? "Deleting…" : "Delete chatbot"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
