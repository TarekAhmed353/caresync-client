"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDaysIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  UserCogIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";
import { appointmentsLink, isRole, roleLabels } from "@/lib/roles";

export type NavUser = {
  name: string;
  email: string;
  image?: string | null;
  role?: string | null;
};

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export function UserAvatar({
  user,
  className,
}: {
  user: NavUser;
  className?: string;
}) {
  return (
    <Avatar className={className}>
      {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
      <AvatarFallback className="bg-secondary font-bold text-primary">
        {getInitials(user.name)}
      </AvatarFallback>
    </Avatar>
  );
}

export function RoleBadge({ role }: { role?: string | null }) {
  if (!isRole(role)) return null;

  return (
    <span className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-secondary-foreground">
      {roleLabels[role]}
    </span>
  );
}

export function UserMenu({ user }: { user: NavUser }) {
  const router = useRouter();
  const role = isRole(user.role) ? user.role : null;
  const appointments = role ? appointmentsLink[role] : null;

  async function handleSignOut() {
    const { error } = await authClient.signOut();

    if (error) {
      toast.error("Could not log you out. Please try again.");
      return;
    }

    toast.success("You have logged out.");
    router.push("/");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          aria-label="Open profile menu"
          className="h-11 gap-2.5 rounded-full py-1 pr-1 pl-1 sm:pr-3"
        >
          <UserAvatar user={user} className="size-9" />
          <span className="hidden max-w-32 flex-col items-start leading-tight sm:flex">
            <span className="max-w-full truncate text-sm font-bold">
              {user.name}
            </span>
            {role && (
              <span className="text-xs font-semibold text-muted-foreground">
                {roleLabels[role]}
              </span>
            )}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-64 p-1.5">
        <DropdownMenuLabel className="flex items-center gap-3 px-2 py-2 font-normal">
          <UserAvatar user={user} className="size-10" />
          <div className="min-w-0 space-y-0.5">
            <p className="truncate text-sm font-bold text-foreground">
              {user.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
            <RoleBadge role={role} />
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild className="px-2 py-2">
            <Link href="/dashboard">
              <LayoutDashboardIcon />
              Dashboard
            </Link>
          </DropdownMenuItem>
          {appointments && (
            <DropdownMenuItem asChild className="px-2 py-2">
              <Link href={appointments.href}>
                <CalendarDaysIcon />
                {appointments.label}
              </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem asChild className="px-2 py-2">
            <Link href="/dashboard/profile">
              <UserCogIcon />
              Profile settings
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          className="px-2 py-2"
          onSelect={handleSignOut}
        >
          <LogOutIcon />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
