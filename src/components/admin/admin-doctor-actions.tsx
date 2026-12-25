"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BadgeCheckIcon,
  BanIcon,
  CheckIcon,
  FileImageIcon,
  Loader2Icon,
  RotateCcwIcon,
  XIcon,
} from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { doctorName } from "@/lib/format";
import type { OwnDoctor } from "@/lib/types";

function useDoctorAction(doctor: OwnDoctor) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function run(path: string, json: unknown, success: string) {
    setBusy(true);
    try {
      await apiFetch(`/api/admin/doctors/${doctor.id}/${path}`, { method: "PATCH", json });
      toast.success(success);
      router.refresh();
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the doctor.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { busy, run };
}

export function LicenseDialog({ doctor }: { doctor: OwnDoctor }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <FileImageIcon />
          View license
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{doctorName(doctor.name)}</DialogTitle>
          <DialogDescription>
            BMDC registration {doctor.registrationNumber}. Check that the name and number match.
          </DialogDescription>
        </DialogHeader>
        <img
          src={doctor.licenseImage}
          alt={`License of ${doctor.name}`}
          className="w-full rounded-2xl border border-border bg-muted object-contain"
        />
        <a
          href={doctor.licenseImage}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-bold text-primary underline-offset-4 hover:underline"
        >
          Open full size in a new tab
        </a>
      </DialogContent>
    </Dialog>
  );
}

function RejectDialog({ doctor }: { doctor: OwnDoctor }) {
  const { busy, run } = useDoctorAction(doctor);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();

  async function submit() {
    if (reason.trim().length < 5) {
      setError("Give a short reason for the doctor (at least 5 characters).");
      return;
    }
    const ok = await run("status", { status: "rejected", reason }, `${doctorName(doctor.name)} was rejected.`);
    if (ok) setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
          <XIcon />
          Reject
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject {doctorName(doctor.name)}?</DialogTitle>
          <DialogDescription>The doctor will see this reason and can fix their profile and submit again.</DialogDescription>
        </DialogHeader>
        <Field data-invalid={!!error}>
          <FieldLabel htmlFor={`reason-${doctor.id}`}>Reason</FieldLabel>
          <Textarea
            id={`reason-${doctor.id}`}
            rows={3}
            placeholder="For example, the registration number on the license does not match the one you entered."
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              setError(undefined);
            }}
            aria-invalid={!!error}
          />
          <FieldError>{error}</FieldError>
        </Field>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Go back
          </Button>
          <Button variant="destructive" onClick={submit} disabled={busy}>
            {busy && <Loader2Icon className="animate-spin" />}
            Reject doctor
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ConfirmStatusButton({
  doctor,
  status,
  label,
  title,
  description,
  icon: Icon,
  destructive,
}: {
  doctor: OwnDoctor;
  status: "approved" | "suspended";
  label: string;
  title: string;
  description: string;
  icon: typeof CheckIcon;
  destructive?: boolean;
}) {
  const { busy, run } = useDoctorAction(doctor);

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          size="sm"
          variant={destructive ? "outline" : "default"}
          className={destructive ? "text-destructive hover:text-destructive" : undefined}
          disabled={busy}
        >
          {busy ? <Loader2Icon className="animate-spin" /> : <Icon />}
          {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Go back</AlertDialogCancel>
          <AlertDialogAction
            variant={destructive ? "destructive" : "default"}
            onClick={() => run("status", { status }, `${doctorName(doctor.name)} is now ${status}.`)}
          >
            {label}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function VerifiedSwitch({ doctor }: { doctor: OwnDoctor }) {
  const { busy, run } = useDoctorAction(doctor);
  const id = `verified-${doctor.id}`;

  return (
    <label htmlFor={id} className="flex items-center gap-2 text-sm font-semibold">
      <Switch
        id={id}
        checked={doctor.isVerified}
        disabled={busy || doctor.status !== "approved"}
        onCheckedChange={(checked) =>
          run(
            "verified",
            { isVerified: checked },
            checked ? "Verified badge added." : "Verified badge removed.",
          )
        }
      />
      <BadgeCheckIcon className="size-4 text-accent-foreground" />
      Verified badge
    </label>
  );
}

export function AdminDoctorActions({ doctor }: { doctor: OwnDoctor }) {
  const name = doctorName(doctor.name);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <LicenseDialog doctor={doctor} />
      {(doctor.status === "pending" || doctor.status === "rejected") && (
        <ConfirmStatusButton
          doctor={doctor}
          status="approved"
          label="Approve"
          title={`Approve ${name}?`}
          description="Their profile will go live and patients can book their open slots."
          icon={CheckIcon}
        />
      )}
      {doctor.status === "pending" && <RejectDialog doctor={doctor} />}
      {doctor.status === "approved" && (
        <ConfirmStatusButton
          doctor={doctor}
          status="suspended"
          label="Suspend"
          title={`Suspend ${name}?`}
          description="Their profile will be hidden from search and patients cannot book new slots. Existing appointments stay as they are."
          icon={BanIcon}
          destructive
        />
      )}
      {doctor.status === "suspended" && (
        <ConfirmStatusButton
          doctor={doctor}
          status="approved"
          label="Reactivate"
          title={`Reactivate ${name}?`}
          description="Their profile will be visible again and patients can book them."
          icon={RotateCcwIcon}
        />
      )}
    </div>
  );
}
