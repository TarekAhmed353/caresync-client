import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CircleCheckBigIcon, HourglassIcon, Undo2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DownloadReceiptButton } from "@/components/appointments/download-buttons";
import { DetailList, ResultCard } from "@/components/payment/result-card";
import { RefreshButton } from "@/components/payment/refresh-button";
import { ApiError } from "@/lib/api-error";
import { doctorName, formatDhakaDate, formatDhakaTime, formatTaka } from "@/lib/format";
import { serverApiFetch } from "@/lib/server-api";
import type { Appointment } from "@/lib/types";

export const metadata: Metadata = { title: "Payment result | CareSync" };

type PaymentResult = {
  state: "paid" | "open" | "expired" | "unpaid" | "refunded";
  appointment: Appointment;
  transaction: { id: string; amount: number; paidAt: string; paymentIntentId: string | null } | null;
};

async function loadResult(sessionId: string) {
  try {
    return await serverApiFetch<PaymentResult>(`/api/payments/session/${encodeURIComponent(sessionId)}`);
  } catch (error) {
    if (error instanceof ApiError && [400, 403, 404].includes(error.status)) {
      redirect("/payment/fail?reason=unknown");
    }
    throw error;
  }
}

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;
  if (!sessionId) redirect("/payment/fail?reason=unknown");

  const { state, appointment, transaction } = await loadResult(sessionId);

  if (state === "expired" || state === "unpaid") {
    redirect(`/payment/fail?reason=${state}&doctor=${appointment.doctorId}`);
  }

  if (state === "open") {
    return (
      <ResultCard
        icon={HourglassIcon}
        tone="info"
        title="Confirming your payment"
        description="Stripe has not told us the result yet. This usually takes a few seconds."
        actions={<RefreshButton auto />}
      />
    );
  }

  if (state === "refunded") {
    return (
      <ResultCard
        icon={Undo2Icon}
        tone="warning"
        title="Your payment is being refunded"
        description="The slot was taken by someone else after your hold ended, so we could not confirm the booking. The full amount goes back to your card."
        actions={
          <Button asChild className="h-11 font-bold">
            <Link href={`/doctors/${appointment.doctorId}`}>Choose another time</Link>
          </Button>
        }
      />
    );
  }

  return (
    <ResultCard
      icon={CircleCheckBigIcon}
      tone="success"
      title="Appointment confirmed"
      description={`Your payment went through and ${doctorName(appointment.doctorName)} is expecting you.`}
      actions={
        <>
          <Button asChild className="h-11 font-bold">
            <Link href="/dashboard/patient/appointments">View my appointments</Link>
          </Button>
          {transaction ? (
            <DownloadReceiptButton
              appointment={appointment}
              payment={transaction}
              size="default"
              className="h-11 font-bold"
            />
          ) : (
            <Button asChild variant="outline" className="h-11 font-bold">
              <Link href="/doctors">Find another specialist</Link>
            </Button>
          )}
        </>
      }
    >
      <DetailList
        rows={[
          { label: "Doctor", value: `${doctorName(appointment.doctorName)}, ${appointment.departmentName}` },
          { label: "Date", value: formatDhakaDate(appointment.slotStart) },
          {
            label: "Time",
            value: `${formatDhakaTime(appointment.slotStart)} to ${formatDhakaTime(appointment.slotEnd)}`,
          },
          {
            label: "Where",
            value: appointment.mode === "online" ? "Online video call" : `${appointment.clinic}, ${appointment.city}`,
          },
          { label: "Amount paid", value: formatTaka(transaction?.amount ?? appointment.fee) },
          ...(transaction?.paymentIntentId ? [{ label: "Payment ID", value: transaction.paymentIntentId }] : []),
        ]}
      />
    </ResultCard>
  );
}
