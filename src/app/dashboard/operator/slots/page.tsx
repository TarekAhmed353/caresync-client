import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarCheckIcon,
  CalendarClockIcon,
  CalendarPlusIcon,
  CalendarXIcon,
  ClockIcon,
  LockIcon,
  MonitorIcon,
  StethoscopeIcon,
  UserRoundIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FilterTabs } from "@/components/dashboard/filter-tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { Pager } from "@/components/dashboard/pager";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { DeleteSlotButton } from "@/components/slots/delete-slot-button";
import { SlotDialog } from "@/components/slots/slot-dialog";
import { requireRole } from "@/lib/dashboard-auth";
import { formatDhakaDate, formatDhakaTime, formatTaka } from "@/lib/format";
import { serverApiFetch } from "@/lib/server-api";
import type { DoctorStatus, Paginated, Slot, SlotState } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Schedule and slots" };

type SlotsResponse = Paginated<Slot> & {
  doctorStatus: DoctorStatus | null;
  baseFee: number | null;
  counts?: { upcoming: number; booked: number; open: number };
};

const stateStyles: Record<SlotState, string> = {
  open: "bg-success text-success-foreground",
  held: "bg-warning text-warning-foreground",
  booked: "bg-secondary text-secondary-foreground",
  completed: "bg-muted text-muted-foreground ring-1 ring-border",
  expired: "bg-muted text-muted-foreground ring-1 ring-border",
};

const stateLabels: Record<SlotState, string> = {
  open: "Open",
  held: "Held, awaiting payment",
  booked: "Booked",
  completed: "Completed",
  expired: "Not booked",
};

function groupByDay(slots: Slot[]) {
  const groups = new Map<string, Slot[]>();
  for (const slot of slots) {
    const key = formatDhakaDate(slot.start, { weekday: "long", year: undefined });
    groups.set(key, [...(groups.get(key) ?? []), slot]);
  }
  return [...groups.entries()];
}

function SlotRow({ slot, baseFee, past }: { slot: Slot; baseFee: number; past: boolean }) {
  const locked = slot.appointment !== null;
  const ModeIcon = slot.mode === "online" ? MonitorIcon : StethoscopeIcon;

  return (
    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="inline-flex items-center gap-2 font-extrabold">
          <ClockIcon className="size-4 text-primary" aria-hidden />
          {formatDhakaTime(slot.start)} to {formatDhakaTime(slot.end)}
        </span>
        <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <ModeIcon className="size-4" aria-hidden />
          {slot.mode === "online" ? "Online" : "In-person"}
        </span>
        <span className="text-sm font-bold">{formatTaka(slot.fee)}</span>
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", stateStyles[slot.state])}>
          {stateLabels[slot.state]}
        </span>
        {slot.appointment && (
          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <UserRoundIcon className="size-4" aria-hidden />
            {slot.appointment.patientName}
          </span>
        )}
      </div>
      <div className="flex gap-2">
        {locked ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <LockIcon className="size-3.5" aria-hidden />
            Locked because it has a booking
          </span>
        ) : (
          <>
            {!past && <SlotDialog slot={slot} baseFee={baseFee} />}
            <DeleteSlotButton slot={slot} />
          </>
        )}
      </div>
    </li>
  );
}

export default async function OperatorSlotsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; page?: string }>;
}) {
  await requireRole("operator");
  const { range, page } = await searchParams;
  const past = range === "past";
  const params = new URLSearchParams();
  if (past) params.set("range", "past");
  if (page) params.set("page", page);
  const data = await serverApiFetch<SlotsResponse>(`/api/slots/mine?${params.toString()}`);
  const approved = data.doctorStatus === "approved";
  const baseFee = data.baseFee ?? 500;

  if (!approved) {
    return (
      <>
        <PageHeader title="Schedule and slots" description="Add the times when patients can book you." />
        <EmptyState
          icon={CalendarXIcon}
          title={data.doctorStatus ? "Your profile is not approved yet" : "Create your doctor profile first"}
          description={
            data.doctorStatus
              ? "You can add slots as soon as an admin approves your profile and license."
              : "Fill in your professional details and upload your license. After approval you can open slots here."
          }
          action={
            <Button asChild className="mt-2 h-10 font-bold">
              <Link href="/dashboard/operator/profile">Go to doctor profile</Link>
            </Button>
          }
        />
      </>
    );
  }

  const hrefFor = (next: number) => {
    const query = new URLSearchParams();
    if (past) query.set("range", "past");
    if (next > 1) query.set("page", String(next));
    const value = query.toString();
    return value ? `/dashboard/operator/slots?${value}` : "/dashboard/operator/slots";
  };

  return (
    <>
      <PageHeader
        title="Schedule and slots"
        description="Add the times when patients can book you. Times are shown in Bangladesh time."
        action={<SlotDialog baseFee={baseFee} />}
      />

      {data.counts && (
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <StatCard label="Upcoming slots" value={data.counts.upcoming} icon={CalendarClockIcon} />
          <StatCard label="Booked" value={data.counts.booked} icon={CalendarCheckIcon} />
          <StatCard label="Still open" value={data.counts.open} icon={CalendarPlusIcon} />
        </div>
      )}

      <div className="mb-5">
        <FilterTabs
          label="Slot range"
          tabs={[
            { label: "Upcoming", href: "/dashboard/operator/slots", active: !past },
            { label: "Past", href: "/dashboard/operator/slots?range=past", active: past },
          ]}
        />
      </div>

      {data.items.length === 0 ? (
        <EmptyState
          icon={CalendarPlusIcon}
          title={past ? "No past slots yet" : "No upcoming slots"}
          description={
            past
              ? "Slots you have held in the past will appear here."
              : "Add a few slots so patients can book you. Add both in-person and online times if you offer them."
          }
          action={past ? undefined : <SlotDialog baseFee={baseFee} />}
        />
      ) : (
        <div className="space-y-5">
          {groupByDay(data.items).map(([day, slots]) => (
            <section key={day} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <h2 className="border-b border-border bg-muted px-4 py-3 text-base">{day}</h2>
              <ul className="divide-y divide-border">
                {slots.map((slot) => (
                  <SlotRow key={slot.id} slot={slot} baseFee={baseFee} past={past} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <Pager page={data.page} totalPages={data.totalPages} hrefFor={hrefFor} />
    </>
  );
}
