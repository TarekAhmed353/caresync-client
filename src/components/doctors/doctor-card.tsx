import Link from "next/link";
import { BriefcaseMedicalIcon, MapPinIcon, StarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VerifiedBadge } from "@/components/doctors/doctor-badges";
import { SaveDoctorButton } from "@/components/doctors/save-doctor-button";
import { DoctorPhoto } from "@/components/doctors/doctor-photo";
import { doctorName, formatTaka } from "@/lib/format";
import type { Doctor } from "@/lib/types";

export function RatingLabel({ rating, count }: { rating: number; count: number }) {
  if (!count) {
    return <span className="text-sm text-muted-foreground">New on CareSync</span>;
  }

  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <StarIcon className="size-4 fill-sunshine text-sunshine" aria-hidden />
      <span className="font-bold">{rating.toFixed(1)}</span>
      <span className="text-muted-foreground">
        ({count} {count === 1 ? "review" : "reviews"})
      </span>
    </span>
  );
}

export function DoctorCard({ doctor, refreshOnUnsave }: { doctor: Doctor; refreshOnUnsave?: boolean }) {
  const extra = doctor.conditions.length - 3;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex gap-4">
        <DoctorPhoto name={doctor.name} photo={doctor.photo} className="size-20" />
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-xs font-bold tracking-wide text-primary uppercase">
            {doctor.departmentName}
          </p>
          <h3 className="truncate text-lg font-extrabold">{doctorName(doctor.name)}</h3>
          <p className="line-clamp-1 text-sm text-muted-foreground">{doctor.qualifications}</p>
          <RatingLabel rating={doctor.averageRating} count={doctor.reviewCount} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {doctor.isVerified && <VerifiedBadge />}
        {doctor.conditions.slice(0, 3).map((condition) => (
          <span
            key={condition}
            className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground"
          >
            {condition}
          </span>
        ))}
        {extra > 0 && (
          <span className="rounded-full px-1.5 py-0.5 text-xs font-semibold text-muted-foreground">
            +{extra} more
          </span>
        )}
      </div>

      <dl className="my-4 space-y-1.5 text-sm">
        <div className="flex items-start gap-2">
          <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          <dt className="sr-only">Clinic</dt>
          <dd className="line-clamp-2">
            {doctor.clinic}, {doctor.city}
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <BriefcaseMedicalIcon className="size-4 shrink-0 text-primary" aria-hidden />
          <dt className="sr-only">Experience</dt>
          <dd>{doctor.experienceYears} years of experience</dd>
        </div>
      </dl>

      <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-4">
        <div>
          <p className="text-xs text-muted-foreground">Consultation fee</p>
          <p className="text-xl font-extrabold">{formatTaka(doctor.baseFee)}</p>
        </div>
        <div className="flex gap-2">
          <SaveDoctorButton doctorId={doctor.id} name={doctorName(doctor.name)} refreshOnChange={refreshOnUnsave} />
          <Button asChild className="h-10 font-bold">
            <Link href={`/doctors/${doctor.id}`}>View and book</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
