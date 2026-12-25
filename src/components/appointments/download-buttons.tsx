"use client";

import { useState } from "react";
import { DownloadIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import type { ReceiptPayment } from "@/lib/pdf";
import type { Appointment, Prescription } from "@/lib/types";

function DownloadButton({ label, size, className, create }: {
  label: string;
  size?: "sm" | "default";
  className?: string;
  create: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      await create();
      toast.success("Your PDF is ready.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create the PDF.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button type="button" variant="outline" size={size} disabled={busy} onClick={run} className={className}>
      {busy ? <Loader2Icon className="animate-spin" /> : <DownloadIcon />}
      {label}
    </Button>
  );
}

export function DownloadReceiptButton({ appointment, payment, size = "sm", className }: {
  appointment: Appointment;
  payment: ReceiptPayment;
  size?: "sm" | "default";
  className?: string;
}) {
  return (
    <DownloadButton
      label="Receipt PDF"
      size={size}
      className={className}
      create={async () => {
        const { downloadReceipt } = await import("@/lib/pdf");
        await downloadReceipt(appointment, payment);
      }}
    />
  );
}

export function DownloadPrescriptionButton({ appointmentId }: { appointmentId: string }) {
  return (
    <DownloadButton
      label="Prescription PDF"
      size="sm"
      create={async () => {
        const [{ downloadPrescription }, data] = await Promise.all([
          import("@/lib/pdf"),
          apiFetch<{ appointment: Appointment & { doctorQualifications: string }; prescription: Prescription }>(
            `/api/appointments/${appointmentId}/prescription`,
          ),
        ]);
        await downloadPrescription(data.appointment, data.prescription);
      }}
    />
  );
}
