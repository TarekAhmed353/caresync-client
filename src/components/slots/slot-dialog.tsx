"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2Icon, MonitorIcon, PencilIcon, PlusIcon, StethoscopeIcon } from "lucide-react";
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
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import { MAX_FEE, MIN_FEE } from "@/lib/constants";
import { dhakaToday, toDhakaDateInput, toDhakaTimeInput } from "@/lib/format";
import type { ConsultationMode, Slot } from "@/lib/types";
import { cn } from "@/lib/utils";

type Errors = Partial<Record<"date" | "startTime" | "endTime" | "fee" | "mode", string>>;

const modes: { value: ConsultationMode; label: string; icon: typeof MonitorIcon }[] = [
  { value: "in-person", label: "In-person", icon: StethoscopeIcon },
  { value: "online", label: "Online", icon: MonitorIcon },
];

function addMinutes(time: string, minutes: number) {
  const [hour, minute] = time.split(":").map(Number);
  const total = Math.min(23 * 60 + 59, hour * 60 + minute + minutes);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export function SlotDialog({ slot, baseFee }: { slot?: Slot; baseFee: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [date, setDate] = useState(slot ? toDhakaDateInput(slot.start) : "");
  const [startTime, setStartTime] = useState(slot ? toDhakaTimeInput(slot.start) : "17:00");
  const [endTime, setEndTime] = useState(slot ? toDhakaTimeInput(slot.end) : "17:30");
  const [fee, setFee] = useState(String(slot?.fee ?? baseFee));
  const [mode, setMode] = useState<ConsultationMode>(slot?.mode ?? "in-person");

  function changeStart(value: string) {
    setStartTime(value);
    if (value && (!endTime || endTime <= value)) setEndTime(addMinutes(value, 30));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Errors = {};
    if (!date) next.date = "Please choose a date.";
    else if (date < dhakaToday()) next.date = "This date has already passed.";
    if (!startTime) next.startTime = "Please choose a start time.";
    if (!endTime) next.endTime = "Please choose an end time.";
    else if (startTime && endTime <= startTime) next.endTime = "End time must be after the start time.";
    const feeNumber = Number(fee);
    if (!Number.isInteger(feeNumber) || feeNumber < MIN_FEE || feeNumber > MAX_FEE) {
      next.fee = `Fee must be a whole number from ${MIN_FEE} to ${MAX_FEE} BDT.`;
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      await apiFetch(slot ? `/api/slots/${slot.id}` : "/api/slots", {
        method: slot ? "PATCH" : "POST",
        json: { date, startTime, endTime, fee: feeNumber, mode },
      });
      toast.success(slot ? "Slot updated." : "Slot added. Patients can book it now.");
      setOpen(false);
      if (!slot) {
        setStartTime(endTime);
        setEndTime(addMinutes(endTime, 30));
      }
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.errors) setErrors(error.errors as Errors);
      toast.error(error instanceof Error ? error.message : "Could not save the slot.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {slot ? (
          <Button variant="outline" size="sm">
            <PencilIcon />
            Edit
          </Button>
        ) : (
          <Button className="h-11 font-bold">
            <PlusIcon />
            Add slot
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={submit} noValidate className="space-y-5">
          <DialogHeader>
            <DialogTitle>{slot ? "Edit slot" : "Add a slot"}</DialogTitle>
            <DialogDescription>Times are in Bangladesh time. Slots cannot overlap each other.</DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field data-invalid={!!errors.date}>
              <FieldLabel htmlFor="slot-date">Date</FieldLabel>
              <Input
                id="slot-date"
                type="date"
                min={dhakaToday()}
                className="h-11"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                aria-invalid={!!errors.date}
              />
              <FieldError>{errors.date}</FieldError>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field data-invalid={!!errors.startTime}>
                <FieldLabel htmlFor="slot-start">Start time</FieldLabel>
                <Input
                  id="slot-start"
                  type="time"
                  step={300}
                  className="h-11"
                  value={startTime}
                  onChange={(event) => changeStart(event.target.value)}
                  aria-invalid={!!errors.startTime}
                />
                <FieldError>{errors.startTime}</FieldError>
              </Field>
              <Field data-invalid={!!errors.endTime}>
                <FieldLabel htmlFor="slot-end">End time</FieldLabel>
                <Input
                  id="slot-end"
                  type="time"
                  step={300}
                  className="h-11"
                  value={endTime}
                  onChange={(event) => setEndTime(event.target.value)}
                  aria-invalid={!!errors.endTime}
                />
                <FieldError>{errors.endTime}</FieldError>
              </Field>
            </div>
            <Field data-invalid={!!errors.fee}>
              <FieldLabel htmlFor="slot-fee">Fee (BDT)</FieldLabel>
              <Input
                id="slot-fee"
                type="number"
                inputMode="numeric"
                min={MIN_FEE}
                max={MAX_FEE}
                className="h-11"
                value={fee}
                onChange={(event) => setFee(event.target.value)}
                aria-invalid={!!errors.fee}
              />
              <FieldDescription>Patients pay this amount when they book this slot.</FieldDescription>
              <FieldError>{errors.fee}</FieldError>
            </Field>
            <FieldSet data-invalid={!!errors.mode}>
              <FieldLegend variant="label">Consultation type</FieldLegend>
              <div className="grid grid-cols-2 gap-2">
                {modes.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={mode === item.value}
                    onClick={() => setMode(item.value)}
                    className={cn(
                      "flex h-11 items-center justify-center gap-2 rounded-2xl border text-sm font-bold transition-colors",
                      mode === item.value
                        ? "border-primary bg-secondary text-primary"
                        : "border-border text-muted-foreground hover:text-primary",
                    )}
                  >
                    <item.icon className="size-4" />
                    {item.label}
                  </button>
                ))}
              </div>
              <FieldError>{errors.mode}</FieldError>
            </FieldSet>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Go back
            </Button>
            <Button type="submit" disabled={busy} className="font-bold">
              {busy && <Loader2Icon className="animate-spin" />}
              {slot ? "Save changes" : "Add slot"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
