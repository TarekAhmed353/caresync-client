"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2Icon, XIcon } from "lucide-react";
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
import { apiFetch } from "@/lib/api";
import { doctorName, formatDhakaDateTime } from "@/lib/format";
import type { Appointment } from "@/lib/types";

export function CancelAppointmentButton({ appointment }: { appointment: Appointment }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function cancel() {
    setBusy(true);
    try {
      await apiFetch(`/api/appointments/${appointment.id}/cancel`, { method: "PATCH" });
      toast.success("Appointment cancelled. The slot is open again.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not cancel the appointment.");
    } finally {
      setBusy(false);
      router.refresh();
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm" disabled={busy} className="text-destructive hover:text-destructive">
          {busy ? <Loader2Icon className="animate-spin" /> : <XIcon />}
          Cancel
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel this appointment?</AlertDialogTitle>
          <AlertDialogDescription>
            Your booking with {doctorName(appointment.doctorName)} on {formatDhakaDateTime(appointment.slotStart)} will
            be cancelled and the time will open for other patients.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={cancel}>
            Cancel appointment
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
