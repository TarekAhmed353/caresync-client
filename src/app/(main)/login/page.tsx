import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthErrorToast } from "@/components/auth/auth-error-toast";
import { SignInForm } from "@/components/auth/sign-in-form";
import { getSafeRedirect } from "@/lib/safe-redirect";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Login",
};

function getErrorMessage(error: string | string[] | undefined) {
  if (!error) return null;

  if (error === "ACCOUNT_SUSPENDED") {
    return "Your account is suspended. Please contact support.";
  }

  return "Google login did not finish. Please try again.";
}

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error, redirect: redirectParam } = await searchParams;
  const redirectTo = getSafeRedirect(redirectParam);
  const session = await getSession();

  if (session) {
    redirect(redirectTo);
  }

  return (
    <AuthCard
      eyebrow="Welcome back"
      title="Login to CareSync"
      description="See your appointments, slots and payments in one place."
      googleRedirectTo={redirectTo}
    >
      <AuthErrorToast message={getErrorMessage(error)} />
      <SignInForm redirectTo={redirectTo} />
    </AuthCard>
  );
}
