import type { Metadata } from "next";
import { CircleAlertIcon, ClockIcon, ShieldCheckIcon } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { DoctorStatusBadge, VerifiedBadge } from "@/components/doctors/doctor-badges";
import { DoctorProfileForm } from "@/components/doctors/doctor-profile-form";
import { requireRole } from "@/lib/dashboard-auth";
import { publicApiFetch } from "@/lib/public-api";
import { serverApiFetch } from "@/lib/server-api";
import type { Department, OwnDoctor } from "@/lib/types";

export const metadata: Metadata = { title: "Doctor profile" };

function StatusNotice({ doctor }: { doctor: OwnDoctor }) {
  if (doctor.status === "approved") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 text-sm">
        <ShieldCheckIcon className="mt-0.5 size-5 shrink-0 text-primary" />
        <p>
          Your profile is live. Patients can find you in search and book your open slots.
        </p>
      </div>
    );
  }

  if (doctor.status === "rejected") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-card p-4 text-sm">
        <CircleAlertIcon className="mt-0.5 size-5 shrink-0 text-destructive" />
        <div className="space-y-1">
          <p className="font-bold">Your profile was not approved.</p>
          {doctor.rejectionReason && <p className="text-muted-foreground">Reason: {doctor.rejectionReason}</p>}
          <p className="text-muted-foreground">Fix the details below and submit again.</p>
        </div>
      </div>
    );
  }

  if (doctor.status === "suspended") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-card p-4 text-sm">
        <CircleAlertIcon className="mt-0.5 size-5 shrink-0 text-destructive" />
        <p>Your listing is suspended and hidden from patients. Please contact support@caresync.com.bd.</p>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 text-sm">
      <ClockIcon className="mt-0.5 size-5 shrink-0 text-primary" />
      <p>An admin is reviewing your license. You can still update your details while you wait.</p>
    </div>
  );
}

export default async function OperatorProfilePage() {
  const user = await requireRole("operator");
  const [{ doctor }, { departments }] = await Promise.all([
    serverApiFetch<{ doctor: OwnDoctor | null }>("/api/doctors/me"),
    publicApiFetch<{ departments: Department[] }>("/api/departments"),
  ]);

  return (
    <>
      <PageHeader
        title="Doctor profile"
        description={
          doctor
            ? "Keep your details up to date. Patients see everything here except your license."
            : "Fill in your professional details and upload your license. An admin will review it before patients can book you."
        }
        action={
          doctor ? (
            <div className="flex flex-wrap gap-2">
              <DoctorStatusBadge status={doctor.status} />
              {doctor.isVerified && <VerifiedBadge />}
            </div>
          ) : null
        }
      />
      {doctor && (
        <div className="mb-6">
          <StatusNotice doctor={doctor} />
        </div>
      )}
      <DoctorProfileForm doctor={doctor} departments={departments} defaultPhoto={user.image ?? null} />
    </>
  );
}
