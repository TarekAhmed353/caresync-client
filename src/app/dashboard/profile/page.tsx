import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/dashboard/page-header";
import { ProfileForm } from "@/components/profile/profile-form";
import { Button } from "@/components/ui/button";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import { serverApiFetch } from "@/lib/server-api";
import type { Profile } from "@/lib/types";

export const metadata: Metadata = { title: "Profile settings" };

export default async function ProfilePage() {
  const user = await requireDashboardUser();
  const { user: profile } = await serverApiFetch<{ user: Profile }>("/api/me");

  return (
    <>
      <PageHeader
        title="Profile settings"
        description={
          user.role === "operator"
            ? "Your account details. Your public department, fee and photo are in your doctor profile."
            : "Keep your contact details up to date."
        }
        action={
          user.role === "operator" ? (
            <Button asChild variant="outline" className="h-11 bg-card px-5 font-bold">
              <Link href="/dashboard/operator/profile">Edit doctor profile</Link>
            </Button>
          ) : undefined
        }
      />
      <ProfileForm key={profile.id} profile={profile} />
    </>
  );
}
