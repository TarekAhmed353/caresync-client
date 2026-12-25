import type { Metadata } from "next";
import Link from "next/link";
import { notFound, unstable_rethrow } from "next/navigation";
import {
  ArrowLeftIcon,
  AwardIcon,
  BriefcaseMedicalIcon,
  GraduationCapIcon,
  MapPinIcon,
  MessageSquareQuoteIcon,
  StarIcon,
} from "lucide-react";
import { BookingPanel } from "@/components/booking/booking-panel";
import { RatingLabel } from "@/components/doctors/doctor-card";
import { VerifiedBadge } from "@/components/doctors/doctor-badges";
import { SaveDoctorButton } from "@/components/doctors/save-doctor-button";
import { DoctorPhoto } from "@/components/doctors/doctor-photo";
import { ApiError } from "@/lib/api-error";
import { doctorName, formatDhakaDate, formatTaka } from "@/lib/format";
import { publicApiFetch } from "@/lib/public-api";
import { getSession } from "@/lib/session";
import type { AvailableSlot, Doctor, Review } from "@/lib/types";

type DoctorDetails = { doctor: Doctor; slots: AvailableSlot[]; reviews: Review[] };
type Params = Promise<{ id: string }>;

async function loadDoctor(id: string) {
  try {
    return await publicApiFetch<DoctorDetails>(`/api/doctors/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

async function getViewer() {
  try {
    const session = await getSession();
    if (!session) return null;
    return { role: session.user.roleChosen === false ? null : (session.user.role as string) };
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  try {
    const { doctor } = await publicApiFetch<DoctorDetails>(`/api/doctors/${encodeURIComponent(id)}`);
    return {
      title: `${doctorName(doctor.name)}, ${doctor.departmentName}`,
      description: `${doctor.departmentName} specialist at ${doctor.clinic}, ${doctor.city}. Book online on CareSync.`,
    };
  } catch {
    return { title: "Doctor" };
  }
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <StarIcon
          key={value}
          className={value <= rating ? "size-4 fill-sunshine text-sunshine" : "size-4 text-border"}
          aria-hidden
        />
      ))}
    </span>
  );
}

export default async function DoctorDetailsPage({ params }: { params: Params }) {
  const { id } = await params;
  const [{ doctor, slots, reviews }, viewer] = await Promise.all([loadDoctor(id), getViewer()]);

  const facts = [
    { icon: GraduationCapIcon, label: "Qualifications", value: doctor.qualifications },
    { icon: BriefcaseMedicalIcon, label: "Experience", value: `${doctor.experienceYears} years` },
    { icon: AwardIcon, label: "BMDC registration", value: doctor.registrationNumber },
    { icon: MapPinIcon, label: "Chamber", value: `${doctor.clinic}, ${doctor.city}` },
  ];

  return (
    <>
      <section className="bg-secondary">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <Link
            href="/doctors"
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
          >
            <ArrowLeftIcon className="size-4" />
            All specialists
          </Link>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <DoctorPhoto name={doctor.name} photo={doctor.photo} className="size-28 sm:size-32" />
            <div className="space-y-2">
              <p className="text-sm font-bold tracking-wide text-primary uppercase">{doctor.departmentName}</p>
              <h1 className="text-3xl sm:text-4xl">{doctorName(doctor.name)}</h1>
              <div className="flex flex-wrap items-center gap-3">
                {doctor.isVerified && <VerifiedBadge />}
                <RatingLabel rating={doctor.averageRating} count={doctor.reviewCount} />
                <span className="text-sm text-muted-foreground">Fee from {formatTaka(doctor.baseFee)}</span>
              </div>
              <div className="pt-1">
                <SaveDoctorButton doctorId={doctor.id} name={doctorName(doctor.name)} withLabel />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_24rem] lg:px-8 lg:py-10">
        <div className="min-w-0 space-y-8">
          <div className="grid gap-3 sm:grid-cols-2">
            {facts.map((fact) => (
              <div key={fact.label} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <fact.icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-muted-foreground">{fact.label}</p>
                  <p className="font-bold break-words">{fact.value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h2 className="text-xl">About</h2>
            <p className="leading-relaxed whitespace-pre-line text-muted-foreground">{doctor.bio}</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-xl">Conditions treated</h2>
            <ul className="flex flex-wrap gap-2">
              {doctor.conditions.map((condition) => (
                <li key={condition} className="rounded-full bg-card px-3 py-1 text-sm font-semibold ring-1 ring-border">
                  {condition}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl">Patient reviews</h2>
            {reviews.length === 0 ? (
              <div className="flex items-center gap-3 rounded-2xl border border-dashed border-border p-5 text-sm text-muted-foreground">
                <MessageSquareQuoteIcon className="size-5 shrink-0" />
                No reviews yet. Reviews come only from patients who completed a visit.
              </div>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {reviews.map((review) => (
                  <li key={review.id} className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-4">
                    <div className="flex items-center gap-3">
                      <DoctorPhoto name={review.patientName} photo={review.patientImage ?? null} className="size-10 rounded-full text-sm" />
                      <div className="min-w-0">
                        <p className="truncate font-bold">{review.patientName}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDhakaDate(review.createdAt, { weekday: undefined })}
                        </p>
                      </div>
                      <span className="ml-auto">
                        <Stars rating={review.rating} />
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{review.comment}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <aside className="min-w-0 lg:row-start-1 lg:col-start-2">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm lg:sticky lg:top-24">
            <h2 className="mb-4 text-xl">Book an appointment</h2>
            <BookingPanel doctor={doctor} slots={slots} viewer={viewer} />
          </div>
        </aside>
      </section>
    </>
  );
}
