"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Bot, CreditCard, Plus, type LucideIcon } from "lucide-react";
import { SearchButton } from "@/components/layout/SearchButton";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useMenuOpen } from "@/hooks/use-menu-open";
import { MAIN_NAV } from "@/lib/navigation";
import { BILLING_HREF } from "@/lib/plans";
import type { Chatbot } from "@/types/dashboard";

interface CommandMenuProps {
  chatbots: Pick<Chatbot, "id" | "name">[];
  showUpgrade: boolean;
}

/** True for text fields, except the palette's own search box. */
function isOtherEditableField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement) || target.closest("[cmdk-root]")) return false;
  return target.isContentEditable || target.matches("input, textarea, select");
}

/** Items use their href as a unique value, so only match on the visible title. */
function matchTitle(_href: string, search: string, titles: string[] = []): number {
  return titles.join(" ").toLowerCase().includes(search.trim().toLowerCase()) ? 1 : 0;
}

export function CommandMenu({ chatbots, showUpgrade }: CommandMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useMenuOpen();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const isShortcut = event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey);
      if (!isShortcut || isOtherEditableField(event.target)) return;
      event.preventDefault();
      setOpen(!open);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, setOpen]);

  function handleSelect(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <SearchButton />
      </DialogTrigger>
      <DialogContent
        className="top-20 translate-y-0 overflow-hidden p-0 sm:max-w-lg"
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">Search</DialogTitle>
        <DialogDescription className="sr-only">Search pages, chatbots and actions</DialogDescription>
        <Command
          label="Search"
          filter={matchTitle}
          className="**:data-[slot=input-group]:h-10! **:data-[slot=input-group]:focus-within:border-ring **:data-[slot=input-group]:focus-within:ring-3 **:data-[slot=input-group]:focus-within:ring-ring/50"
        >
          <CommandInput
            placeholder="Search pages, chatbots and actions…"
            className="text-base md:text-sm"
          />
          <CommandList className="mt-1 max-h-96">
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading="Pages">
              {MAIN_NAV.map(({ title, href, icon }) => (
                <PaletteItem key={href} title={title} href={href} icon={icon} onSelect={handleSelect} />
              ))}
            </CommandGroup>
            {chatbots.length > 0 && (
              <CommandGroup heading="Chatbots">
                {chatbots.map(({ id, name }) => (
                  <PaletteItem
                    key={id}
                    title={name}
                    href={`/dashboard/chatbots/${id}`}
                    icon={Bot}
                    onSelect={handleSelect}
                  />
                ))}
              </CommandGroup>
            )}
            <CommandGroup heading="Actions">
              <PaletteItem
                title="Create chatbot"
                href="/dashboard/chatbots/new"
                icon={Plus}
                onSelect={handleSelect}
              />
              {showUpgrade && (
                <PaletteItem title="Upgrade plan" href={BILLING_HREF} icon={CreditCard} onSelect={handleSelect} />
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

interface PaletteItemProps {
  title: string;
  href: string;
  icon: LucideIcon;
  onSelect: (href: string) => void;
}

function PaletteItem({ title, href, icon: Icon, onSelect }: PaletteItemProps) {
  return (
    <CommandItem value={href} keywords={[title]} onSelect={() => onSelect(href)} className="min-h-10">
      <Icon className="text-muted-foreground" aria-hidden />
      <span className="truncate">{title}</span>
    </CommandItem>
  );
}
