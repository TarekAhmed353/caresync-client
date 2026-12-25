import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { DepartmentIcon } from "@/components/shared/department-icon";
import type { Department } from "@/lib/types";

export function DepartmentCard({ department }: { department: Department }) {
  const count = department.doctorCount ?? 0;

  return (
    <Link
      href={`/doctors?department=${department.slug}`}
      className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-lg hover:shadow-primary/10 focus-visible:border-primary"
    >
      <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
        <DepartmentIcon icon={department.icon} className="size-7" />
      </span>
      <h3 className="mt-5 text-xl">{department.name}</h3>
      <p className="mt-2 mb-5 text-sm leading-relaxed text-muted-foreground">{department.description}</p>
      <span className="mt-auto flex items-center justify-between text-sm font-bold text-primary">
        {count === 0 ? "No doctors yet" : `${count} ${count === 1 ? "specialist" : "specialists"}`}
        <ArrowRightIcon className="size-4.5 transition-transform duration-300 group-hover:translate-x-1" />
      </span>
    </Link>
  );
}
