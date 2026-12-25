import { Skeleton } from "@/components/ui/skeleton";
import { DoctorGridSkeleton } from "@/components/doctors/doctor-grid-skeleton";

export default function Loading() {
  return (
    <>
      <section className="bg-secondary">
        <div className="mx-auto max-w-7xl space-y-4 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <Skeleton className="h-10 w-72" />
          <Skeleton className="h-5 w-full max-w-xl" />
          <Skeleton className="h-11 w-full max-w-2xl" />
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <DoctorGridSkeleton />
      </section>
    </>
  );
}
