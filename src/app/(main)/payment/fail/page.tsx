import type { Metadata } from "next";
import Link from "next/link";
import { CircleXIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResultCard } from "@/components/payment/result-card";

export const metadata: Metadata = { title: "Payment not completed | CareSync" };

const messages: Record<string, { title: string; description: string }> = {
  expired: {
    title: "Payment time ran out",
    description: "The payment page expired before the payment finished, so we released your slot. No money was taken.",
  },
  unpaid: {
    title: "Payment was not completed",
    description: "Stripe did not confirm a payment for this booking. No money was taken. You can book the slot again if it is still open.",
  },
  unknown: {
    title: "We could not find this payment",
    description: "The payment link is not valid for your account. Check My appointments to see your bookings.",
  },
};

export default async function PaymentFailPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string; doctor?: string }>;
}) {
  const { reason, doctor } = await searchParams;
  const message = messages[reason ?? ""] ?? messages.unpaid;
  const safeDoctor = doctor && /^[a-f0-9]{24}$/i.test(doctor) ? doctor : null;

  return (
    <ResultCard
      icon={CircleXIcon}
      tone="danger"
      title={message.title}
      description={message.description}
      actions={
        <>
          <Button asChild className="h-11 font-bold">
            <Link href={safeDoctor ? `/doctors/${safeDoctor}` : "/doctors"}>
              {safeDoctor ? "Pick a slot again" : "Find a specialist"}
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-11 font-bold">
            <Link href="/dashboard/patient/appointments">My appointments</Link>
          </Button>
        </>
      }
    />
  );
}
