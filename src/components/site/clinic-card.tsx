import Link from "next/link";
import { ArrowRightIcon, Building2Icon, MapPinIcon } from "lucide-react";
import { formatTaka } from "@/lib/format";
import type { Clinic } from "@/lib/types";

export function ClinicCard({ clinic }: { clinic: Clinic }) {
  const query = new URLSearchParams({ search: clinic.name, location: clinic.city });

  return (
    <article className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-background p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
          <Building2Icon className="size-5" />
        </span>
        <div className="min-w-0">
          <h3 className="text-lg leading-snug">{clinic.name}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPinIcon className="size-4 text-primary" aria-hidden />
            {clinic.city}
          </p>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        {clinic.departments.join(", ")}. Fees from {formatTaka(clinic.startingFee)}.
      </p>
      <Link
        href={`/doctors?${query}`}
        className="mt-auto inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
      >
        See {clinic.doctorCount} {clinic.doctorCount === 1 ? "doctor" : "doctors"}
        <ArrowRightIcon className="size-4" />
      </Link>
    </article>
  );
}
