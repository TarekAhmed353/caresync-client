"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CreditCardIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

export function PayNowButton({
  appointmentId,
  label = "Pay now",
  className,
  size,
}: {
  appointmentId: string;
  label?: string;
  className?: string;
  size?: "sm" | "default";
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function pay() {
    setBusy(true);
    try {
      const { url } = await apiFetch<{ url: string }>("/api/payments/checkout", {
        method: "POST",
        json: { appointmentId },
      });
      window.location.assign(url);
    } catch (error) {
      setBusy(false);
      toast.error(error instanceof Error ? error.message : "Could not open the payment page.");
      router.refresh();
    }
  }

  return (
    <Button onClick={pay} disabled={busy} size={size} className={cn("font-bold", className)}>
      {busy ? <Loader2Icon className="animate-spin" /> : <CreditCardIcon />}
      {label}
    </Button>
  );
}
