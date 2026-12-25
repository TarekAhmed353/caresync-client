"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckIcon, Loader2Icon, RotateCcwIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import type { Ticket } from "@/lib/types";

export function TicketStatusButton({ ticket }: { ticket: Ticket }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const isOpen = ticket.status === "open";

  async function handleClick() {
    setSaving(true);
    try {
      const result = await apiFetch<{ message: string }>(`/api/admin/tickets/${ticket.id}`, {
        method: "PATCH",
        json: { status: isOpen ? "resolved" : "open" },
      });
      toast.success(result.message);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the ticket.");
    } finally {
      setSaving(false);
    }
  }

  const Icon = saving ? Loader2Icon : isOpen ? CheckIcon : RotateCcwIcon;

  return (
    <Button variant={isOpen ? "default" : "outline"} className="h-10 px-4 font-bold" disabled={saving} onClick={handleClick}>
      <Icon className={saving ? "animate-spin" : undefined} />
      {isOpen ? "Mark resolved" : "Reopen"}
    </Button>
  );
}
