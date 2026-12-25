import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldAlertIcon } from "lucide-react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Account suspended",
};

export default async function AccountSuspendedPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (!session.user.isSuspended) {
    redirect("/dashboard");
  }

  return (
    <section className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm sm:p-10">
        <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <ShieldAlertIcon className="size-6" />
        </span>
        <h1 className="mb-2 text-3xl">Your account is suspended</h1>
        <p className="mb-8 text-sm text-muted-foreground">
          You cannot use the dashboard or book appointments right now. Please
          write to support@caresync.com.bd if you think this is a mistake.
        </p>
        <SignOutButton />
      </div>
    </section>
  );
}
