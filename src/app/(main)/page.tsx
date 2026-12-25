import Link from "next/link";
import { SearchIcon, ShieldCheckIcon, StarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <section className="bg-secondary">
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-sm font-semibold text-foreground">
          <StarIcon className="size-4 fill-sunshine text-sunshine" />
          Verified specialists across Bangladesh
        </span>
        <h1 className="max-w-3xl text-4xl text-foreground sm:text-5xl lg:text-6xl">
          See the right specialist, at a time that suits you
        </h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          Search doctors by department or city, pick an open slot and pay
          securely. In-person visits and online consultations.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg" className="h-12 px-6 text-base font-bold">
            <Link href="/doctors">
              <SearchIcon />
              Find a specialist
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-12 bg-card px-6 text-base font-bold"
          >
            <Link href="/register">
              <ShieldCheckIcon />
              Join as a doctor
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
