import type { Metadata } from "next";
import { MapPinIcon, StethoscopeIcon } from "lucide-react";
import { AdminDoctorActions, VerifiedSwitch } from "@/components/admin/admin-doctor-actions";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterTabs, withParams } from "@/components/dashboard/filter-tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { Pager } from "@/components/dashboard/pager";
import { SearchBox } from "@/components/dashboard/search-box";
import { DoctorStatusBadge } from "@/components/doctors/doctor-badges";
import { UserAvatar } from "@/components/layout/user-menu";
import { requireRole } from "@/lib/dashboard-auth";
import { doctorName, formatDhakaDate, formatTaka } from "@/lib/format";
import { serverApiFetch } from "@/lib/server-api";
import type { DoctorStatus, OwnDoctor, Paginated } from "@/lib/types";

export const metadata: Metadata = { title: "Doctor verification" };

const tabs: { label: string; value: DoctorStatus | "all" }[] = [
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
  { label: "Suspended", value: "suspended" },
  { label: "All", value: "all" },
];

type DoctorsResponse = Paginated<OwnDoctor> & { counts: Partial<Record<DoctorStatus, number>> };

export default async function AdminDoctorsPage({ searchParams }: PageProps<"/dashboard/admin/doctors">) {
  await requireRole("admin");
  const params = await searchParams;
  const status = typeof params.status === "string" ? params.status : "pending";
  const search = typeof params.search === "string" ? params.search : "";
  const page = typeof params.page === "string" ? params.page : "1";

  const query = new URLSearchParams({ page, limit: "10" });
  if (status !== "all") query.set("status", status);
  if (search) query.set("search", search);

  const data = await serverApiFetch<DoctorsResponse>(`/api/admin/doctors?${query}`);
  const current = new URLSearchParams();
  if (status !== "pending") current.set("status", status);
  if (search) current.set("search", search);
  const base = "/dashboard/admin/doctors";
  const totalAll = Object.values(data.counts).reduce((sum, value) => sum + (value ?? 0), 0);

  return (
    <>
      <PageHeader
        title="Doctor verification"
        description="Check each license, then approve or reject the listing. Only approved doctors appear in search."
      />
      <div className="mb-6 flex flex-col gap-4">
        <SearchBox placeholder="Search by name, email, BMDC number or clinic" label="Search doctors" />
        <FilterTabs
          label="Filter by status"
          tabs={tabs.map((tab) => ({
            label: tab.label,
            href: withParams(base, current, { status: tab.value === "pending" ? null : tab.value }),
            active: tab.value === status,
            count: tab.value === "all" ? totalAll : (data.counts[tab.value] ?? 0),
          }))}
        />
      </div>

      {data.items.length === 0 ? (
        <EmptyState
          icon={StethoscopeIcon}
          title="No doctors here"
          description={search ? "Try a different search." : "There are no doctors with this status right now."}
        />
      ) : (
        <ul className="space-y-4">
          {data.items.map((doctor) => (
            <li key={doctor.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="flex min-w-0 gap-4">
                  <UserAvatar user={{ name: doctor.name, email: "", image: doctor.photo }} className="size-14 shrink-0" />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-extrabold">{doctorName(doctor.name)}</p>
                      <DoctorStatusBadge status={doctor.status} />
                    </div>
                    <p className="text-sm font-semibold text-primary">
                      {doctor.departmentName} · {doctor.experienceYears} years
                    </p>
                    <p className="text-sm text-muted-foreground">{doctor.qualifications}</p>
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <MapPinIcon className="size-3.5" />
                        {doctor.clinic}, {doctor.city}
                      </span>
                      <span>BMDC {doctor.registrationNumber}</span>
                      <span>Fee {formatTaka(doctor.baseFee)}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Submitted {formatDhakaDate(doctor.createdAt)}
                    </p>
                    {doctor.status === "rejected" && doctor.rejectionReason && (
                      <p className="text-sm text-destructive">Reason: {doctor.rejectionReason}</p>
                    )}
                  </div>
                </div>
                <div className="shrink-0">
                  <VerifiedSwitch doctor={doctor} />
                </div>
              </div>
              <div className="mt-4 border-t border-border pt-4">
                <AdminDoctorActions doctor={doctor} />
              </div>
            </li>
          ))}
        </ul>
      )}

      <Pager
        page={data.page}
        totalPages={data.totalPages}
        hrefFor={(next) => {
          const pageParams = new URLSearchParams(current);
          pageParams.set("page", String(next));
          return `${base}?${pageParams}`;
        }}
      />
    </>
  );
}
