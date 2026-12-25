import type { AppointmentStatus, TransactionStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const base = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap";

const appointmentStyles: Record<AppointmentStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-warning text-warning-foreground" },
  confirmed: { label: "Confirmed", className: "bg-success text-success-foreground" },
  "in-progress": { label: "In progress", className: "bg-primary text-primary-foreground" },
  completed: { label: "Completed", className: "bg-secondary text-secondary-foreground" },
  cancelled: { label: "Cancelled", className: "bg-destructive/12 text-destructive" },
};

const transactionStyles: Record<TransactionStatus, { label: string; className: string }> = {
  paid: { label: "Paid", className: "bg-success text-success-foreground" },
  refunded: { label: "Refunded", className: "bg-secondary text-secondary-foreground" },
  "refund-needed": { label: "Refund needed", className: "bg-warning text-warning-foreground" },
};

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  const style = appointmentStyles[status];
  return <span className={cn(base, style.className)}>{style.label}</span>;
}

export function PaymentStatusBadge({ status }: { status: "paid" | "unpaid" }) {
  return (
    <span
      className={cn(
        base,
        status === "paid" ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground ring-1 ring-border",
      )}
    >
      {status === "paid" ? "Paid" : "Unpaid"}
    </span>
  );
}

export function TransactionStatusBadge({ status }: { status: TransactionStatus }) {
  const style = transactionStyles[status];
  return <span className={cn(base, style.className)}>{style.label}</span>;
}
