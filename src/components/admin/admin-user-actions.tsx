"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BanIcon, Loader2Icon, ShieldCheckIcon } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiFetch } from "@/lib/api";
import { type Role, roleLabels } from "@/lib/roles";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role | null;
  roleChosen?: boolean;
  isSuspended?: boolean;
  createdAt: string;
};

export function AdminUserActions({ user }: { user: AdminUser }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [pendingRole, setPendingRole] = useState<Role | null>(null);
  const nextSuspended = !user.isSuspended;

  async function patch(path: string, json: unknown, success: string) {
    setBusy(true);
    try {
      await apiFetch(`/api/admin/users/${user.id}/${path}`, { method: "PATCH", json });
      toast.success(success);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the user.");
    } finally {
      setBusy(false);
      setPendingRole(null);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select
        value={user.role ?? undefined}
        onValueChange={(value) => setPendingRole(value as Role)}
        disabled={busy}
      >
        <SelectTrigger className="h-9 w-36" aria-label={`Role of ${user.name}`}>
          <SelectValue placeholder="No role" />
        </SelectTrigger>
        <SelectContent>
          {(Object.keys(roleLabels) as Role[]).map((role) => (
            <SelectItem key={role} value={role}>
              {roleLabels[role]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <AlertDialog open={pendingRole !== null} onOpenChange={(open) => !open && setPendingRole(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Make {user.name} {pendingRole ? `a ${roleLabels[pendingRole].toLowerCase()}` : ""}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingRole === "admin"
                ? "Admins can approve doctors, change roles and see every booking and payment."
                : user.role === "operator"
                  ? "Their doctor listing will be suspended so patients cannot book them."
                  : "Their dashboard will change the next time they open it."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Go back</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                pendingRole &&
                patch("role", { role: pendingRole }, `${user.name} is now ${roleLabels[pendingRole].toLowerCase()}.`)
              }
            >
              Change role
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            size="sm"
            variant="outline"
            className={nextSuspended ? "text-destructive hover:text-destructive" : undefined}
            disabled={busy}
          >
            {busy ? <Loader2Icon className="animate-spin" /> : nextSuspended ? <BanIcon /> : <ShieldCheckIcon />}
            {nextSuspended ? "Suspend" : "Reactivate"}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{nextSuspended ? `Suspend ${user.name}?` : `Reactivate ${user.name}?`}</AlertDialogTitle>
            <AlertDialogDescription>
              {nextSuspended
                ? "They will be logged out straight away and cannot log in until you reactivate them. A doctor's listing is also suspended."
                : "They will be able to log in again. A doctor's listing stays suspended until you reactivate it in Doctor verification."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Go back</AlertDialogCancel>
            <AlertDialogAction
              variant={nextSuspended ? "destructive" : "default"}
              onClick={() =>
                patch(
                  "suspension",
                  { isSuspended: nextSuspended },
                  nextSuspended ? `${user.name} is suspended and logged out.` : `${user.name} is active again.`,
                )
              }
            >
              {nextSuspended ? "Suspend user" : "Reactivate user"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
