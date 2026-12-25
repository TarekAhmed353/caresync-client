import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDaysIcon, ClockIcon, MapPinIcon, MonitorIcon, StarIcon } from "lucide-react";
import { CancelAppointmentButton } from "@/components/appointments/cancel-appointment-button";
import { DownloadPrescriptionButton } from "@/components/appointments/download-buttons";
import { ReviewDialog } from "@/components/appointments/review-dialog";
import { AppointmentStatusBadge, PaymentStatusBadge } from "@/components/appointments/status-badges";
import { FilterTabs } from "@/components/dashboard/filter-tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { Pager } from "@/components/dashboard/pager";
import { DoctorPhoto } from "@/components/doctors/doctor-photo";
import { PayNowButton } from "@/components/payment/pay-now-button";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/dashboard-auth";
import { doctorName, formatDhakaDate, formatDhakaTime, formatTaka } from "@/lib/format";
import { serverApiFetch } from "@/lib/server-api";
import type { Paginated, PatientAppointment } from "@/lib/types";

export const metadata: Metadata = { title: "My appointments" };

const base = "/dashboard/patient/appointments";
const views = ["upcoming", "completed", "cancelled"] as const;
const labels = { upcoming: "Upcoming", completed: "Completed", cancelled: "Cancelled" };
const emptyText = {
  upcoming: "Find a specialist and pick a time that suits you. Your booking will show up here.",
  completed: "After a consultation, your visit, prescription and review will be here.",
  cancelled: "Bookings you cancel, or do not pay for in time, are listed here.",
};

type Response = Paginated<PatientAppointment> & { counts: Record<(typeof views)[number], number> };

function AppointmentCard({ appointment }: { appointment: PatientAppointment }) {
  const online = appointment.mode === "online";
  const payable = appointment.status === "pending" && appointment.paymentStatus === "unpaid";

  return (
    <li className="flex h-full min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start gap-4">
        <DoctorPhoto name={appointment.doctorName} photo={appointment.doctorPhoto ?? null} className="size-14 text-base" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg">{doctorName(appointment.doctorName)}</h2>
          <p className="text-sm text-muted-foreground">{appointment.departmentName}</p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <AppointmentStatusBadge status={appointment.status} />
          <PaymentStatusBadge status={appointment.paymentStatus} />
        </div>
      </div>
      <div className="grid gap-2 text-sm">
        <p className="flex items-center gap-2 font-bold">
          <CalendarDaysIcon className="size-4 shrink-0 text-primary" aria-hidden />
          {formatDhakaDate(appointment.slotStart)}
        </p>
        <p className="flex items-center gap-2">
          <ClockIcon className="size-4 shrink-0 text-primary" aria-hidden />
          {formatDhakaTime(appointment.slotStart)} to {formatDhakaTime(appointment.slotEnd)}
        </p>
        <p className="flex items-start gap-2">
          {online ? (
            <MonitorIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          ) : (
            <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          )}
          {online ? "Online consultation" : `${appointment.clinic}, ${appointment.city}`}
        </p>
      </div>
      <p className="line-clamp-3 rounded-2xl bg-muted p-3 text-sm text-muted-foreground">
        <span className="font-bold text-foreground">Symptoms: </span>
        {appointment.symptoms}
      </p>
      {appointment.status === "cancelled" && appointment.cancelReason && (
        <p className="text-sm text-muted-foreground">{appointment.cancelReason}</p>
      )}
      {payable && appointment.holdExpiresAt && (
        <p className="text-sm font-semibold">Pay before {formatDhakaTime(appointment.holdExpiresAt)} to keep this slot.</p>
      )}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <p className="font-extrabold">{formatTaka(appointment.fee)}</p>
        <div className="flex flex-wrap gap-2">
          {payable && (
            <>
              <CancelAppointmentButton appointment={appointment} />
              <PayNowButton appointmentId={appointment.id} size="sm" />
            </>
          )}
          {appointment.hasPrescription && <DownloadPrescriptionButton appointmentId={appointment.id} />}
          {appointment.status === "completed" && !appointment.review && <ReviewDialog appointment={appointment} />}
          {appointment.review && (
            <span className="inline-flex items-center gap-1.5 text-sm font-bold">
              <StarIcon className="size-4 fill-sunshine text-sunshine" aria-hidden />
              You rated {appointment.review.rating} of 5
            </span>
          )}
          {appointment.status === "cancelled" && (
            <Button asChild variant="outline" size="sm">
              <Link href={`/doctors/${appointment.doctorId}`}>Book again</Link>
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}

export default async function PatientAppointmentsPage({ searchParams }: PageProps<"/dashboard/patient/appointments">) {
  await requireRole("patient");
  const params = await searchParams;
  const view = views.find((item) => item === params.view) ?? "upcoming";
  const page = typeof params.page === "string" ? params.page : "1";
  const data = await serverApiFetch<Response>(`/api/appointments/mine?${new URLSearchParams({ view, page })}`);

  return (
    <>
      <PageHeader
        title="My appointments"
        description="Follow your bookings. You can cancel while a booking is pending. Times are in Bangladesh time."
        action={
          <Button asChild className="h-11 font-bold">
            <Link href="/doctors">Book a specialist</Link>
          </Button>
        }
      />
      <div className="mb-6">
        <FilterTabs
          label="Appointment status"
          tabs={views.map((item) => ({
            label: labels[item],
            href: `${base}?view=${item}`,
            active: item === view,
            count: data.counts[item],
          }))}
        />
      </div>
      {data.items.length === 0 ? (
        <EmptyState
          icon={CalendarDaysIcon}
          title={`No ${view} appointments`}
          description={emptyText[view]}
          action={
            <Button asChild className="mt-2 h-10 font-bold">
              <Link href="/doctors">Find specialists</Link>
            </Button>
          }
        />
      ) : (
        <ul className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {data.items.map((appointment) => (
            <AppointmentCard key={appointment.id} appointment={appointment} />
          ))}
        </ul>
      )}
      <Pager page={data.page} totalPages={data.totalPages} hrefFor={(next) => `${base}?view=${view}&page=${next}`} />
    </>
  );
}
