import { Skeleton } from "@/components/ui/skeleton";

export function DoctorGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading specialists">
      <Skeleton className="mb-4 h-5 w-56" />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className="space-y-4 rounded-2xl border border-border bg-card p-5">
            <div className="flex gap-4">
              <Skeleton className="size-20 rounded-2xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-5 w-36" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
