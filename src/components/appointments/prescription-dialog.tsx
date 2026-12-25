"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FilePenLineIcon, Loader2Icon, PlusIcon, Trash2Icon } from "lucide-react";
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
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import type { Medicine, QueueItem } from "@/lib/types";

type Row = Medicine & { key: number };
type Errors = Partial<Record<"diagnosis" | "medicines" | "advice" | "notes" | "followUp", string>>;

const columns: { key: keyof Medicine; label: string; placeholder: string }[] = [
  { key: "name", label: "Medicine", placeholder: "Paracetamol 500 mg" },
  { key: "dosage", label: "Dosage", placeholder: "1 + 0 + 1" },
  { key: "duration", label: "Duration", placeholder: "5 days" },
  { key: "instructions", label: "Instructions", placeholder: "After food" },
];

export function PrescriptionDialog({ item }: { item: QueueItem }) {
  const router = useRouter();
  const saved = item.prescription;
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [diagnosis, setDiagnosis] = useState(saved?.diagnosis ?? "");
  const [rows, setRows] = useState<Row[]>(
    (saved?.medicines ?? [{ name: "", dosage: "", duration: "", instructions: "" }]).map((row, index) => ({
      ...row,
      key: index,
    })),
  );
  const [advice, setAdvice] = useState(saved?.advice ?? "");
  const [notes, setNotes] = useState(saved?.notes ?? "");
  const [followUp, setFollowUp] = useState(saved?.followUp ?? "");
  const id = (name: string) => `${name}-${item.id}`;

  function changeRow(key: number, field: keyof Medicine, value: string) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, [field]: value } : row)));
  }

  function addRow() {
    setRows((current) => [
      ...current,
      { key: Math.max(-1, ...current.map((row) => row.key)) + 1, name: "", dosage: "", duration: "", instructions: "" },
    ]);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const medicines = rows
      .map(({ name, dosage, duration, instructions }) => ({ name, dosage, duration, instructions }))
      .filter((row) => Object.values(row).some((value) => value.trim()));
    setErrors({});
    setBusy(true);
    try {
      const { message } = await apiFetch<{ message: string }>(`/api/appointments/${item.id}/prescription`, {
        method: "PUT",
        json: { diagnosis, medicines, advice, notes, followUp },
      });
      toast.success(message);
      setOpen(false);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.errors) setErrors(error.errors as Errors);
      toast.error(error instanceof Error ? error.message : "Could not save the prescription.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && setOpen(next)}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <FilePenLineIcon />
          {saved ? "Edit prescription" : "Write prescription"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <form onSubmit={submit} noValidate className="space-y-5">
          <DialogHeader>
            <DialogTitle>Prescription for {item.patientName}</DialogTitle>
            <DialogDescription>The patient can read and download everything you write here, notes included.</DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field data-invalid={!!errors.diagnosis}>
              <FieldLabel htmlFor={id("diagnosis")}>Diagnosis</FieldLabel>
              <Input
                id={id("diagnosis")}
                className="h-11"
                maxLength={200}
                value={diagnosis}
                onChange={(event) => setDiagnosis(event.target.value)}
                aria-invalid={!!errors.diagnosis}
              />
              <FieldError>{errors.diagnosis}</FieldError>
            </Field>
            <div className="space-y-3">
              <p className="text-sm font-medium">Medicines</p>
              {rows.map((row, index) => (
                <div key={row.key} className="rounded-2xl border border-border p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-xs font-bold text-muted-foreground">Medicine {index + 1}</p>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Remove medicine ${index + 1}`}
                      onClick={() => setRows((current) => current.filter((other) => other.key !== row.key))}
                    >
                      <Trash2Icon />
                    </Button>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {columns.map((column) => (
                      <Input
                        key={column.key}
                        aria-label={`${column.label} ${index + 1}`}
                        placeholder={`${column.label}, e.g. ${column.placeholder}`}
                        className="h-10"
                        maxLength={100}
                        value={row[column.key]}
                        onChange={(event) => changeRow(row.key, column.key, event.target.value)}
                      />
                    ))}
                  </div>
                </div>
              ))}
              {errors.medicines && <p className="text-sm text-destructive">{errors.medicines}</p>}
              <Button type="button" variant="outline" size="sm" disabled={rows.length >= 15} onClick={addRow}>
                <PlusIcon />
                Add medicine
              </Button>
            </div>
            <Field data-invalid={!!errors.advice}>
              <FieldLabel htmlFor={id("advice")}>Advice</FieldLabel>
              <Textarea
                id={id("advice")}
                rows={3}
                maxLength={1000}
                placeholder="Rest, food, exercise and tests to do."
                value={advice}
                onChange={(event) => setAdvice(event.target.value)}
              />
              <FieldError>{errors.advice}</FieldError>
            </Field>
            <Field data-invalid={!!errors.notes}>
              <FieldLabel htmlFor={id("notes")}>Consultation notes</FieldLabel>
              <Textarea
                id={id("notes")}
                rows={4}
                maxLength={2000}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />
              <FieldDescription>Findings and what you discussed.</FieldDescription>
              <FieldError>{errors.notes}</FieldError>
            </Field>
            <Field data-invalid={!!errors.followUp}>
              <FieldLabel htmlFor={id("follow")}>Follow-up</FieldLabel>
              <Input
                id={id("follow")}
                className="h-11"
                maxLength={100}
                placeholder="After 2 weeks with test reports"
                value={followUp}
                onChange={(event) => setFollowUp(event.target.value)}
              />
              <FieldError>{errors.followUp}</FieldError>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={busy} onClick={() => setOpen(false)}>
              Go back
            </Button>
            <Button type="submit" disabled={busy} className="font-bold">
              {busy && <Loader2Icon className="animate-spin" />}
              Save prescription
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
