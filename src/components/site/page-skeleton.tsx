import { Skeleton } from "@/components/ui/skeleton";

export function PageSkeleton() {
  return (
    <>
      <section className="bg-secondary">
        <div className="mx-auto max-w-7xl space-y-4 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <Skeleton className="h-12 w-full max-w-md" />
          <Skeleton className="h-6 w-full max-w-xl" />
        </div>
      </section>
      <section className="mx-auto grid w-full max-w-7xl gap-5 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <Skeleton key={item} className="h-52 rounded-2xl" />
        ))}
      </section>
    </>
  );
}
