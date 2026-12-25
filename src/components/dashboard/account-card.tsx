import { MailIcon, PhoneIcon, ShieldCheckIcon } from "lucide-react";
import { RoleBadge, UserAvatar } from "@/components/layout/user-menu";
import { serverApiFetch } from "@/lib/server-api";

type MeResponse = {
  user: {
    id: string;
    name: string;
    email: string;
    image: string | null;
    phone: string | null;
    role: string;
  };
};

export async function AccountCard() {
  const result = await serverApiFetch<MeResponse>("/api/me").catch(
    (error: Error) => ({ error: error.message }),
  );

  if ("error" in result) {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-card p-5 text-sm text-destructive">
        Could not load your account from the server. {result.error}
      </div>
    );
  }

  const { user } = result;

  return (
    <div className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <UserAvatar user={user} className="size-12" />
        <div className="min-w-0">
          <p className="truncate font-extrabold">{user.name}</p>
          <RoleBadge role={user.role} />
        </div>
      </div>
      <ul className="space-y-2 text-sm text-muted-foreground">
        <li className="flex items-center gap-2">
          <MailIcon className="size-4 text-primary" />
          <span className="truncate">{user.email}</span>
        </li>
        <li className="flex items-center gap-2">
          <PhoneIcon className="size-4 text-primary" />
          {user.phone || "No phone number yet"}
        </li>
        <li className="flex items-center gap-2">
          <ShieldCheckIcon className="size-4 text-primary" />
          Signed in securely
        </li>
      </ul>
    </div>
  );
}
