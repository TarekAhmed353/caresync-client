"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { RolePicker } from "@/components/auth/role-picker";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import type { SignUpRole } from "@/lib/roles";

export function ChooseRoleForm() {
  const router = useRouter();
  const [role, setRole] = useState<SignUpRole | "">("");
  const [error, setError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!role) {
      setError("Please choose how you want to use CareSync.");
      toast.error("Please choose a role first.");
      return;
    }

    setIsSubmitting(true);

    const response = await fetch("/api/account/role", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    }).catch(() => null);
    const result = await response?.json().catch(() => null);

    if (!response?.ok) {
      setIsSubmitting(false);
      toast.error(result?.message || "Could not save your role. Please try again.");

      if (response?.status === 409) {
        router.push("/dashboard");
        router.refresh();
      }
      return;
    }

    toast.success(
      role === "operator"
        ? "You are all set as a doctor. Complete your doctor profile next."
        : "You are all set as a patient.",
    );
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FieldGroup>
        <RolePicker
          value={role}
          onChange={(next) => {
            setRole(next);
            setError(undefined);
          }}
          error={error}
        />

        <Button
          type="submit"
          className="h-11 w-full text-base font-bold"
          disabled={isSubmitting}
        >
          {isSubmitting && <Loader2Icon className="animate-spin" />}
          {isSubmitting ? "Saving..." : "Continue"}
        </Button>
      </FieldGroup>
    </form>
  );
}
