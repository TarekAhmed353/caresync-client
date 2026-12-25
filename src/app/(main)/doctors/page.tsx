import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SearchXIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Pager } from "@/components/dashboard/pager";
import { SearchBox } from "@/components/dashboard/search-box";
import { EmptyState } from "@/components/shared/empty-state";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { DoctorFilters } from "@/components/doctors/doctor-filters";
import { DoctorGridSkeleton } from "@/components/doctors/doctor-grid-skeleton";
import { MobileFilters } from "@/components/doctors/mobile-filters";
import { sortOptions } from "@/lib/doctor-sort";
import { publicApiFetch } from "@/lib/public-api";
import type { Department, Doctor, Paginated } from "@/lib/types";

export const metadata: Metadata = {
  title: "Find Specialists | CareSync",
  description: "Search approved specialists across Bangladesh by department, city and fee.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const ALLOWED = ["search", "department", "location", "minFee", "maxFee", "verified", "sort", "page"];

function toParams(raw: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams();
  for (const key of ALLOWED) {
    const value = raw[key];
    const single = Array.isArray(value) ? value[0] : value;
    if (single) params.set(key, single);
  }
  return params;
}

async function DoctorResults({ query }: { query: string }) {
  const params = new URLSearchParams(query);
  const data = await publicApiFetch<Paginated<Doctor>>(`/api/doctors?${params.toString()}`);
  const sortLabel = sortOptions.find((option) => option.value === (params.get("sort") ?? "rating"))?.label;

  if (data.items.length === 0) {
    return (
      <EmptyState
        icon={SearchXIcon}
        title="No specialists match your search"
        description="Try another department or city, widen the fee range, or clear the filters to see every approved doctor."
        action={
          <Button asChild className="mt-2 h-10 font-bold">
            <Link href="/doctors">Show all specialists</Link>
          </Button>
        }
      />
    );
  }

  function hrefFor(page: number) {
    const next = new URLSearchParams(params);
    if (page > 1) next.set("page", String(page));
    else next.delete("page");
    return `/doctors?${next.toString()}`;
  }

  return (
    <div>
      <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
        <span className="font-bold text-foreground">{data.total}</span>{" "}
        {data.total === 1 ? "specialist" : "specialists"} found. Sorted by {sortLabel?.toLowerCase()}.
      </p>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {data.items.map((doctor) => (
          <DoctorCard key={doctor.id} doctor={doctor} />
        ))}
      </div>
      <Pager page={data.page} totalPages={data.totalPages} hrefFor={hrefFor} />
    </div>
  );
}

export default async function DoctorsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = toParams(await searchParams);
  const query = params.toString();
  const { departments } = await publicApiFetch<{ departments: Department[] }>("/api/departments");
  const activeCount = ["department", "location", "minFee", "maxFee", "verified", "sort"].filter((key) =>
    params.has(key),
  ).length;

  return (
    <>
      <section className="bg-secondary">
        <div className="mx-auto max-w-7xl space-y-5 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="max-w-2xl space-y-2">
            <h1 className="text-3xl sm:text-4xl">Find a specialist</h1>
            <p className="text-muted-foreground">
              Every doctor here has been checked by our team. Search by name, condition or clinic, then
              filter by department, city and fee.
            </p>
          </div>
          <div className="max-w-2xl">
            <SearchBox placeholder="Try migraine, knee pain or a doctor's name" label="Search specialists" />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[17rem_1fr] lg:px-8 lg:py-10">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-24">
            <h2 className="mb-4 text-lg">Filters</h2>
            <DoctorFilters key={query} departments={departments} />
          </div>
        </aside>

        <div className="min-w-0 space-y-4">
          <div className="lg:hidden">
            <MobileFilters key={query} departments={departments} activeCount={activeCount} />
          </div>
          <Suspense key={query} fallback={<DoctorGridSkeleton />}>
            <DoctorResults query={query} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
