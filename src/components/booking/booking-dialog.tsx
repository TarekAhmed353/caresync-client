"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarCheckIcon, ClockIcon, Loader2Icon, LockIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import { doctorName, formatDhakaDate, formatDhakaTime, formatTaka } from "@/lib/format";
import type { Appointment, AvailableSlot, Doctor } from "@/lib/types";

const MAX = 600;

export function BookingDialog({
  doctor,
  slot,
  onTaken,
}: {
  doctor: Doctor;
  slot: AvailableSlot | null;
  onTaken: () => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [symptoms, setSymptoms] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!slot) return;
    const text = symptoms.trim();
    if (text.length < 10) {
      setError("Please describe your symptoms in at least 10 characters.");
      return;
    }
    setError("");
    setBusy(true);

    try {
      const { appointment } = await apiFetch<{ appointment: Appointment }>("/api/appointments", {
        method: "POST",
        json: { slotId: slot.id, symptoms: text },
      });
      const { url } = await apiFetch<{ url: string }>("/api/payments/checkout", {
        method: "POST",
        json: { appointmentId: appointment.id },
      });
      toast.success("Slot held. Taking you to secure payment.");
      window.location.assign(url);
    } catch (caught) {
      setBusy(false);
      if (caught instanceof ApiError && caught.errors?.symptoms) setError(caught.errors.symptoms);
      const message = caught instanceof Error ? caught.message : "Could not book this slot.";
      toast.error(message);
      if (caught instanceof ApiError && caught.status === 409) {
        setOpen(false);
        onTaken();
        router.refresh();
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && setOpen(next)}>
      <DialogTrigger asChild>
        <Button className="h-11 w-full font-bold" disabled={!slot}>
          <CalendarCheckIcon />
          Book this slot
        </Button>
      </DialogTrigger>
      {slot && (
        <DialogContent>
          <form onSubmit={submit} noValidate className="space-y-5">
            <DialogHeader>
              <DialogTitle>Confirm your booking</DialogTitle>
              <DialogDescription>Check the details, tell the doctor how you feel, then pay to confirm.</DialogDescription>
            </DialogHeader>

            <dl className="grid gap-2 rounded-2xl bg-muted p-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Doctor</dt>
                <dd className="text-right font-bold">{doctorName(doctor.name)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">When</dt>
                <dd className="text-right font-bold">
                  {formatDhakaDate(slot.start)}, {formatDhakaTime(slot.start)} to {formatDhakaTime(slot.end)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Where</dt>
                <dd className="text-right font-bold">
                  {slot.mode === "online" ? "Online video call" : `${doctor.clinic}, ${doctor.city}`}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-border pt-2">
                <dt className="text-muted-foreground">Fee</dt>
                <dd className="text-lg font-extrabold">{formatTaka(slot.fee)}</dd>
              </div>
            </dl>

            <Field data-invalid={!!error}>
              <FieldLabel htmlFor="booking-symptoms">Your symptoms</FieldLabel>
              <Textarea
                id="booking-symptoms"
                rows={4}
                maxLength={MAX}
                placeholder="For example: chest tightness when climbing stairs for two weeks, no fever."
                value={symptoms}
                onChange={(event) => setSymptoms(event.target.value)}
                aria-invalid={!!error}
              />
              <FieldDescription>
                Only this doctor can read this. {symptoms.length}/{MAX}
              </FieldDescription>
              <FieldError>{error}</FieldError>
            </Field>

            <p className="flex items-start gap-2 text-xs text-muted-foreground">
              <ClockIcon className="mt-0.5 size-4 shrink-0" />
              We hold this slot for you for 35 minutes while you pay. If payment is not finished, the slot opens again.
            </p>

            <DialogFooter>
              <Button type="button" variant="outline" disabled={busy} onClick={() => setOpen(false)}>
                Go back
              </Button>
              <Button type="submit" disabled={busy} className="font-bold">
                {busy ? <Loader2Icon className="animate-spin" /> : <LockIcon />}
                Pay {formatTaka(slot.fee)}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      )}
    </Dialog>
  );
}
