"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCheckIcon, Loader2Icon, PlayIcon, UserCheckIcon, UserXIcon } from "lucide-react";
import { toast } from "sonner";
import { DownloadPrescriptionButton } from "@/components/appointments/download-buttons";
import { PrescriptionDialog } from "@/components/appointments/prescription-dialog";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import type { QueueItem } from "@/lib/types";

export function QueueActions({ item }: { item: QueueItem }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  async function run(key: string, path: string, json: unknown) {
    setBusy(key);
    try {
      const { message } = await apiFetch<{ message: string }>(`/api/appointments/${item.id}/${path}`, {
        method: "PATCH",
        json,
      });
      toast.success(message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update this appointment.");
    } finally {
      setBusy(null);
      router.refresh();
    }
  }

  const disabled = busy !== null;
  const icon = (key: string, idle: React.ReactNode) => (busy === key ? <Loader2Icon className="animate-spin" /> : idle);

  return (
    <div className="flex flex-wrap gap-2">
      {item.status === "confirmed" && (
        <>
          <Button
            size="sm"
            variant={item.attended === true ? "secondary" : "outline"}
            aria-pressed={item.attended === true}
            disabled={disabled}
            onClick={() => run("present", "attendance", { attended: true })}
          >
            {icon("present", <UserCheckIcon />)}
            Present
          </Button>
          <Button
            size="sm"
            variant={item.attended === false ? "secondary" : "outline"}
            aria-pressed={item.attended === false}
            disabled={disabled}
            onClick={() => run("absent", "attendance", { attended: false })}
          >
            {icon("absent", <UserXIcon />)}
            Absent
          </Button>
          <Button
            size="sm"
            className="font-bold"
            disabled={disabled || item.attended === false}
            onClick={() => run("start", "status", { status: "in-progress" })}
          >
            {icon("start", <PlayIcon />)}
            Start consultation
          </Button>
        </>
      )}
      {(item.status === "in-progress" || item.status === "completed") && (
        <PrescriptionDialog item={item} />
      )}
      {item.prescription && <DownloadPrescriptionButton appointmentId={item.id} />}
      {item.status === "in-progress" && (
        <Button
          size="sm"
          className="font-bold"
          disabled={disabled}
          onClick={() => run("complete", "status", { status: "completed" })}
        >
          {icon("complete", <CheckCheckIcon />)}
          Mark completed
        </Button>
      )}
    </div>
  );
}
