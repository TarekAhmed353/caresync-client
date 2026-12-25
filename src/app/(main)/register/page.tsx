import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { getSafeRedirect } from "@/lib/safe-redirect";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Register",
};

export default async function RegisterPage({
  searchParams,
}: PageProps<"/register">) {
  const { role, redirect: redirectParam } = await searchParams;
  const redirectTo = getSafeRedirect(redirectParam);
  const session = await getSession();

  if (session) {
    redirect(redirectTo);
  }

  const defaultRole = role === "operator" || role === "patient" ? role : "";

  return (
    <AuthCard
      eyebrow="Join CareSync"
      title="Create your account"
      description="Book verified specialists, or offer your own consultations."
      googleRedirectTo={redirectTo}
    >
      <SignUpForm defaultRole={defaultRole} redirectTo={redirectTo} />
    </AuthCard>
  );
}
