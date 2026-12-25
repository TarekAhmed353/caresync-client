import type { Metadata } from "next";
import { ClipboardListIcon, ClockIcon, HistoryIcon, MonitorIcon, PhoneIcon, StethoscopeIcon } from "lucide-react";
import { QueueActions } from "@/components/appointments/queue-actions";
import { AppointmentStatusBadge } from "@/components/appointments/status-badges";
import { FilterTabs } from "@/components/dashboard/filter-tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { Pager } from "@/components/dashboard/pager";
import { DoctorPhoto } from "@/components/doctors/doctor-photo";
import { EmptyState } from "@/components/shared/empty-state";
import { requireRole } from "@/lib/dashboard-auth";
import { formatDhakaDate, formatDhakaTime } from "@/lib/format";
import { serverApiFetch } from "@/lib/server-api";
import type { Paginated, QueueItem } from "@/lib/types";

export const metadata: Metadata = { title: "Patient queue" };

const base = "/dashboard/operator/queue";
const views = ["active", "today", "completed"] as const;
const labels = { active: "To see", today: "Today", completed: "Completed" };
const emptyText = {
  active: "When patients book and pay for your slots, they appear here in time order.",
  today: "You have no paid appointments today.",
  completed: "Consultations you complete are kept here with their prescriptions.",
};

type Response = Paginated<QueueItem> & { counts: Record<(typeof views)[number], number> };

function QueueCard({ item }: { item: QueueItem }) {
  const ModeIcon = item.mode === "online" ? MonitorIcon : StethoscopeIcon;

  return (
    <li className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start gap-4">
        <DoctorPhoto name={item.patientName} photo={item.patientImage} className="size-14 text-base" />
        <div className="min-w-0 flex-1 space-y-1">
          <h2 className="text-lg">{item.patientName}</h2>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 font-bold text-foreground">
              <ClockIcon className="size-4 text-primary" aria-hidden />
              {formatDhakaDate(item.slotStart, { year: undefined })}, {formatDhakaTime(item.slotStart)} to{" "}
              {formatDhakaTime(item.slotEnd)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ModeIcon className="size-4" aria-hidden />
              {item.mode === "online" ? "Online" : "In-person"}
            </span>
            {item.patientPhone && (
              <a href={`tel:${item.patientPhone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1.5 hover:text-primary">
                <PhoneIcon className="size-4" aria-hidden />
                {item.patientPhone}
              </a>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {item.status === "confirmed" && item.attended !== null && (
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold ring-1 ring-border">
              {item.attended ? "Present" : "Absent"}
            </span>
          )}
          <AppointmentStatusBadge status={item.status} />
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl bg-muted p-4 text-sm">
          <p className="mb-1 flex items-center gap-2 font-bold">
            <ClipboardListIcon className="size-4 text-primary" aria-hidden />
            Symptoms
          </p>
          <p className="break-words whitespace-pre-line text-muted-foreground">{item.symptoms}</p>
        </div>
        <div className="rounded-2xl bg-muted p-4 text-sm">
          <p className="mb-1 flex items-center gap-2 font-bold">
            <HistoryIcon className="size-4 text-primary" aria-hidden />
            Medical history
          </p>
          <p className="break-words whitespace-pre-line text-muted-foreground">
            {item.medicalHistory || "The patient has not added a medical history."}
          </p>
        </div>
      </div>
      {item.prescription && (
        <p className="text-sm">
          <span className="font-bold">Diagnosis: </span>
          {item.prescription.diagnosis}
        </p>
      )}
      <QueueActions item={item} />
    </li>
  );
}

export default async function OperatorQueuePage({ searchParams }: PageProps<"/dashboard/operator/queue">) {
  await requireRole("operator");
  const params = await searchParams;
  const view = views.find((item) => item === params.view) ?? "active";
  const page = typeof params.page === "string" ? params.page : "1";
  const data = await serverApiFetch<Response>(`/api/appointments/queue?${new URLSearchParams({ view, page })}`);

  return (
    <>
      <PageHeader
        title="Patient queue"
        description="Mark attendance, start and complete consultations, and write prescriptions."
      />
      <div className="mb-6">
        <FilterTabs
          label="Queue view"
          tabs={views.map((item) => ({
            label: labels[item],
            href: `${base}?view=${item}`,
            active: item === view,
            count: data.counts[item],
          }))}
        />
      </div>
      {data.items.length === 0 ? (
        <EmptyState icon={ClipboardListIcon} title="No patients here" description={emptyText[view]} />
      ) : (
        <ul className="space-y-4">
          {data.items.map((item) => (
            <QueueCard key={item.id} item={item} />
          ))}
        </ul>
      )}
      <Pager page={data.page} totalPages={data.totalPages} hrefFor={(next) => `${base}?view=${view}&page=${next}`} />
    </>
  );
}
