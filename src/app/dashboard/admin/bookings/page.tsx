import type { Metadata } from "next";
import { CalendarDaysIcon } from "lucide-react";
import { AppointmentStatusBadge, PaymentStatusBadge } from "@/components/appointments/status-badges";
import { FilterTabs, withParams } from "@/components/dashboard/filter-tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { Pager } from "@/components/dashboard/pager";
import { SearchBox } from "@/components/dashboard/search-box";
import { EmptyState } from "@/components/shared/empty-state";
import { requireRole } from "@/lib/dashboard-auth";
import { doctorName, formatDhakaDateTime, formatTaka } from "@/lib/format";
import { serverApiFetch } from "@/lib/server-api";
import type { Appointment, Paginated } from "@/lib/types";

export const metadata: Metadata = { title: "All bookings" };

const base = "/dashboard/admin/bookings";
const tabs = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "In progress", value: "in-progress" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

type Response = Paginated<Omit<Appointment, "symptoms">> & { counts: Record<string, number> };

export default async function AdminBookingsPage({ searchParams }: PageProps<"/dashboard/admin/bookings">) {
  await requireRole("admin");
  const params = await searchParams;
  const current = new URLSearchParams();
  if (typeof params.status === "string") current.set("status", params.status);
  if (typeof params.search === "string") current.set("search", params.search);
  const status = current.get("status") ?? "all";
  const query = new URLSearchParams(current);
  if (typeof params.page === "string") query.set("page", params.page);
  const data = await serverApiFetch<Response>(`/api/admin/bookings?${query}`);
  const total = Object.values(data.counts).reduce((sum, value) => sum + value, 0);

  return (
    <>
      <PageHeader
        title="All bookings"
        description="Every appointment on the platform. Symptoms and medical details stay private between patient and doctor."
      />
      <div className="mb-6 flex flex-col gap-4">
        <SearchBox placeholder="Search by patient, doctor or clinic" label="Search bookings" />
        <FilterTabs
          label="Filter by status"
          tabs={tabs.map((tab) => ({
            label: tab.label,
            href: withParams(base, current, { status: tab.value === "all" ? null : tab.value }),
            active: tab.value === status,
            count: tab.value === "all" ? total : (data.counts[tab.value] ?? 0),
          }))}
        />
      </div>
      {data.items.length === 0 ? (
        <EmptyState icon={CalendarDaysIcon} title="No bookings found" description="Try another status or search word." />
      ) : (
        <ul className="space-y-3">
          {data.items.map((item) => (
            <li
              key={item.id}
              className="grid gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm md:grid-cols-[1fr_1fr_auto] md:items-center"
            >
              <div className="min-w-0">
                <p className="font-extrabold">{item.patientName}</p>
                <p className="truncate text-sm text-muted-foreground">{item.patientEmail}</p>
              </div>
              <div className="min-w-0 text-sm">
                <p className="font-bold">
                  {doctorName(item.doctorName)}, {item.departmentName}
                </p>
                <p className="text-muted-foreground">
                  {formatDhakaDateTime(item.slotStart)}, {item.mode === "online" ? "online" : "in-person"}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 md:justify-end">
                <AppointmentStatusBadge status={item.status} />
                <PaymentStatusBadge status={item.paymentStatus} />
                <span className="font-extrabold">{formatTaka(item.fee)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pager
        page={data.page}
        totalPages={data.totalPages}
        hrefFor={(next) => withParams(base, current, { page: String(next) })}
      />
    </>
  );
}
