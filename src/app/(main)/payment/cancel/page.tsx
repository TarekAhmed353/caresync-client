import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CircleCheckBigIcon, CirclePauseIcon, CircleXIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PayNowButton } from "@/components/payment/pay-now-button";
import { DetailList, ResultCard } from "@/components/payment/result-card";
import { ApiError } from "@/lib/api-error";
import { doctorName, formatDhakaDateTime, formatDhakaTime, formatTaka } from "@/lib/format";
import { serverApiFetch } from "@/lib/server-api";
import type { Appointment } from "@/lib/types";

export const metadata: Metadata = { title: "Payment cancelled | CareSync" };

function isHeld(appointment: Appointment) {
  return (
    appointment.status === "pending" &&
    appointment.paymentStatus === "unpaid" &&
    appointment.holdExpiresAt !== null &&
    new Date(appointment.holdExpiresAt).getTime() > Date.now()
  );
}

async function loadAppointment(id: string) {
  try {
    const { appointment } = await serverApiFetch<{ appointment: Appointment }>(
      `/api/appointments/${encodeURIComponent(id)}`,
    );
    return appointment;
  } catch (error) {
    if (error instanceof ApiError && [400, 403, 404].includes(error.status)) return null;
    throw error;
  }
}

export default async function PaymentCancelPage({
  searchParams,
}: {
  searchParams: Promise<{ appointment?: string }>;
}) {
  const { appointment: id } = await searchParams;
  const appointment = id ? await loadAppointment(id) : null;
  if (!appointment) redirect("/payment/fail?reason=unknown");

  const held = isHeld(appointment);

  if (appointment.paymentStatus === "paid") {
    return (
      <ResultCard
        icon={CircleCheckBigIcon}
        tone="success"
        title="This booking is already paid"
        description="Your payment went through earlier, so nothing else is needed."
        actions={
          <Button asChild className="h-11 font-bold">
            <Link href="/dashboard/patient/appointments">View my appointments</Link>
          </Button>
        }
      />
    );
  }

  if (!held) {
    return (
      <ResultCard
        icon={CircleXIcon}
        tone="danger"
        title="Your hold has ended"
        description="The payment was not finished in time, so the slot is open to others again. No money was taken."
        actions={
          <Button asChild className="h-11 font-bold">
            <Link href={`/doctors/${appointment.doctorId}`}>Pick a slot again</Link>
          </Button>
        }
      />
    );
  }

  return (
    <ResultCard
      icon={CirclePauseIcon}
      tone="warning"
      title="Payment cancelled"
      description={`You left the payment page. We are still holding your slot until ${formatDhakaTime(appointment.holdExpiresAt!)}, Dhaka time.`}
      actions={
        <>
          <PayNowButton appointmentId={appointment.id} label={`Pay ${formatTaka(appointment.fee)} now`} className="h-11" />
          <Button asChild variant="outline" className="h-11 font-bold">
            <Link href="/dashboard/patient/appointments">Decide later</Link>
          </Button>
        </>
      }
    >
      <DetailList
        rows={[
          { label: "Doctor", value: doctorName(appointment.doctorName) },
          { label: "When", value: formatDhakaDateTime(appointment.slotStart) },
          { label: "Status", value: "Pending, awaiting payment" },
        ]}
      />
    </ResultCard>
  );
}
