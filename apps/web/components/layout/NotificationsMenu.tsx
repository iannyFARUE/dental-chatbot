"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { RelativeTime } from "@/components/common/RelativeTime";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMenuOpen } from "@/hooks/use-menu-open";
import type { Notification } from "@/types/dashboard";

interface NotificationsMenuProps {
  notifications: Notification[];
}

export function NotificationsMenu({ notifications }: NotificationsMenuProps) {
  const [open, setOpen] = useMenuOpen();
  // Local only: read state isn't saved yet.
  const [readIds, setReadIds] = useState<string[]>([]);

  const isUnread = ({ id, isRead }: Notification) => !isRead && !readIds.includes(id);
  const unreadCount = notifications.filter(isUnread).length;

  return (
    // Not modal, so opening the search palette with the keyboard closes this menu.
    <DropdownMenu modal={false} open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="relative size-10"
          aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
        >
          <Bell className="size-5" aria-hidden />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 size-2 rounded-full bg-primary ring-2 ring-card" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="text-sm text-foreground">Notifications</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {notifications.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">You&apos;re all caught up</p>
        ) : (
          <>
            {notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                isUnread={isUnread(notification)}
              />
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="min-h-10 justify-center font-medium text-primary"
              disabled={unreadCount === 0}
              onSelect={(event) => {
                event.preventDefault();
                setReadIds(notifications.map(({ id }) => id));
              }}
            >
              Mark all as read
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** A menu item so the keyboard can reach it, but selecting it does nothing yet. */
function NotificationItem({ notification, isUnread }: { notification: Notification; isUnread: boolean }) {
  return (
    <DropdownMenuItem className="min-h-10 items-start gap-2 py-2" onSelect={(event) => event.preventDefault()}>
      <span className="flex h-5 w-2 shrink-0 items-center">
        {isUnread && (
          <span className="size-2 rounded-full bg-primary">
            <span className="sr-only">Unread</span>
          </span>
        )}
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span>{notification.title}</span>
        <RelativeTime iso={notification.occurredAt} />
      </span>
    </DropdownMenuItem>
  );
}
