import { BadgeCheckIcon } from "lucide-react";
import type { DoctorStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const statusStyles: Record<DoctorStatus, string> = {
  pending: "bg-warning text-warning-foreground",
  approved: "bg-success text-success-foreground",
  rejected: "bg-destructive/12 text-destructive",
  suspended: "bg-muted text-muted-foreground ring-1 ring-border",
};

const statusLabels: Record<DoctorStatus, string> = {
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
  suspended: "Suspended",
};

export function DoctorStatusBadge({ status }: { status: DoctorStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold",
        statusStyles[status],
      )}
    >
      {statusLabels[status]}
    </span>
  );
}

export function VerifiedBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-accent-foreground",
        className,
      )}
    >
      <BadgeCheckIcon className="size-3.5" />
      Verified
    </span>
  );
}
