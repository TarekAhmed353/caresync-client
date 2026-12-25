import type { Metadata } from "next";
import { CreditCardIcon, ReceiptTextIcon, WalletIcon } from "lucide-react";
import { TransactionStatusBadge } from "@/components/appointments/status-badges";
import { FilterTabs, withParams } from "@/components/dashboard/filter-tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { Pager } from "@/components/dashboard/pager";
import { SearchBox } from "@/components/dashboard/search-box";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { requireRole } from "@/lib/dashboard-auth";
import { doctorName, formatDhakaDateTime, formatTaka } from "@/lib/format";
import { serverApiFetch } from "@/lib/server-api";
import type { Paginated, TransactionStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Transaction audit" };

const base = "/dashboard/admin/transactions";
const tabs = [
  { label: "All", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Refunded", value: "refunded" },
  { label: "Refund needed", value: "refund-needed" },
];

type AuditItem = {
  id: string;
  appointmentId: string;
  paymentIntentId: string | null;
  patientName: string;
  patientEmail: string;
  doctorName: string;
  amount: number;
  status: TransactionStatus;
  paidAt: string;
};

type Response = Paginated<AuditItem> & { counts: Record<string, number>; totalRevenue: number };

export default async function AdminTransactionsPage({ searchParams }: PageProps<"/dashboard/admin/transactions">) {
  await requireRole("admin");
  const params = await searchParams;
  const current = new URLSearchParams();
  if (typeof params.status === "string") current.set("status", params.status);
  if (typeof params.search === "string") current.set("search", params.search);
  const status = current.get("status") ?? "all";
  const query = new URLSearchParams(current);
  if (typeof params.page === "string") query.set("page", params.page);
  const data = await serverApiFetch<Response>(`/api/admin/transactions?${query}`);
  const total = Object.values(data.counts).reduce((sum, value) => sum + value, 0);

  return (
    <>
      <PageHeader title="Transaction audit" description="All payment records processed through Stripe." />
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <StatCard label="Total revenue" value={formatTaka(data.totalRevenue)} icon={WalletIcon} />
        <StatCard label="Payment records" value={total} icon={CreditCardIcon} />
      </div>
      <div className="mb-6 flex flex-col gap-4">
        <SearchBox placeholder="Search by patient, doctor or payment ID" label="Search transactions" />
        <FilterTabs
          label="Filter by payment status"
          tabs={tabs.map((tab) => ({
            label: tab.label,
            href: withParams(base, current, { status: tab.value === "all" ? null : tab.value }),
            active: tab.value === status,
            count: tab.value === "all" ? total : (data.counts[tab.value] ?? 0),
          }))}
        />
      </div>
      {data.items.length === 0 ? (
        <EmptyState icon={ReceiptTextIcon} title="No transactions found" description="Try another status or search word." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
          <table className="w-full min-w-3xl text-left text-sm">
            <thead className="bg-muted text-muted-foreground">
              <tr>
                {["Paid on", "Patient", "Doctor", "Payment ID", "Booking", "Status"].map((label) => (
                  <th key={label} scope="col" className="px-4 py-3 font-bold">
                    {label}
                  </th>
                ))}
                <th scope="col" className="px-4 py-3 text-right font-bold">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 whitespace-nowrap">{formatDhakaDateTime(item.paidAt)}</td>
                  <td className="px-4 py-3">
                    <p className="font-bold">{item.patientName}</p>
                    <p className="text-xs text-muted-foreground">{item.patientEmail}</p>
                  </td>
                  <td className="px-4 py-3">{doctorName(item.doctorName)}</td>
                  <td className="max-w-44 px-4 py-3 text-xs break-all">{item.paymentIntentId ?? "Not available"}</td>
                  <td className="px-4 py-3 text-xs">{item.appointmentId.slice(-8).toUpperCase()}</td>
                  <td className="px-4 py-3">
                    <TransactionStatusBadge status={item.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-extrabold whitespace-nowrap">{formatTaka(item.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager
        page={data.page}
        totalPages={data.totalPages}
        hrefFor={(next) => withParams(base, current, { page: String(next) })}
      />
    </>
  );
}
