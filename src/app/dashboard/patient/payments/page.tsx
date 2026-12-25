import type { Metadata } from "next";
import { CreditCardIcon, ReceiptTextIcon, WalletIcon } from "lucide-react";
import { DownloadReceiptButton } from "@/components/appointments/download-buttons";
import { TransactionStatusBadge } from "@/components/appointments/status-badges";
import { PageHeader } from "@/components/dashboard/page-header";
import { Pager } from "@/components/dashboard/pager";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { requireRole } from "@/lib/dashboard-auth";
import { doctorName, formatDhakaDateTime, formatTaka } from "@/lib/format";
import { serverApiFetch } from "@/lib/server-api";
import type { Paginated, Payment } from "@/lib/types";

export const metadata: Metadata = { title: "Payment history" };

type Response = Paginated<Payment> & { totalSpent: number; paidCount: number };

export default async function PatientPaymentsPage({ searchParams }: PageProps<"/dashboard/patient/payments">) {
  await requireRole("patient");
  const params = await searchParams;
  const page = typeof params.page === "string" ? params.page : "1";
  const data = await serverApiFetch<Response>(`/api/payments/mine?${new URLSearchParams({ page })}`);

  return (
    <>
      <PageHeader title="Payment history" description="Every payment you made on CareSync, with its payment ID." />
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <StatCard label="Total paid" value={formatTaka(data.totalSpent)} icon={WalletIcon} />
        <StatCard label="Paid bookings" value={data.paidCount} icon={CreditCardIcon} />
      </div>
      {data.items.length === 0 ? (
        <EmptyState
          icon={ReceiptTextIcon}
          title="No payments yet"
          description="When you pay for an appointment, the record and receipt will be here."
        />
      ) : (
        <ul className="space-y-3">
          {data.items.map((payment) => (
            <li
              key={payment.id}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm md:flex-row md:items-center"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-extrabold">
                  {payment.appointment
                    ? `${doctorName(payment.appointment.doctorName)}, ${payment.appointment.departmentName}`
                    : "Consultation"}
                </p>
                <p className="text-sm text-muted-foreground">Paid on {formatDhakaDateTime(payment.paidAt)}</p>
                {payment.paymentIntentId && (
                  <p className="text-xs break-all text-muted-foreground">Payment ID: {payment.paymentIntentId}</p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <TransactionStatusBadge status={payment.status} />
                <p className="text-lg font-extrabold">{formatTaka(payment.amount)}</p>
                {payment.appointment && <DownloadReceiptButton appointment={payment.appointment} payment={payment} />}
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pager
        page={data.page}
        totalPages={data.totalPages}
        hrefFor={(next) => `/dashboard/patient/payments?page=${next}`}
      />
    </>
  );
}
