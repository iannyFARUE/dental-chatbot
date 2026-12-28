import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface UserAvatarProps {
  initials: string;
}

export function UserAvatar({ initials }: UserAvatarProps) {
  return (
    <Avatar aria-hidden>
      <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
