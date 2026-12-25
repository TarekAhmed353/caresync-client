import type { Metadata } from "next";
import { DepartmentActiveSwitch, DepartmentDialog } from "@/components/admin/department-dialog";
import { PageHeader } from "@/components/dashboard/page-header";
import { DepartmentIcon } from "@/components/shared/department-icon";
import { requireRole } from "@/lib/dashboard-auth";
import { serverApiFetch } from "@/lib/server-api";
import type { Department } from "@/lib/types";

export const metadata: Metadata = { title: "Departments" };

export default async function AdminDepartmentsPage() {
  await requireRole("admin");
  const { departments, icons } = await serverApiFetch<{ departments: Department[]; icons: string[] }>(
    "/api/admin/departments",
  );

  return (
    <>
      <PageHeader
        title="Departments"
        description="Add or edit the departments patients can search and the AI assistant can suggest."
        action={<DepartmentDialog icons={icons} />}
      />
      <ul className="grid gap-4 md:grid-cols-2">
        {departments.map((department) => (
          <li key={department.id} className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                <DepartmentIcon icon={department.icon} className="size-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-extrabold">{department.name}</p>
                <p className="text-sm text-muted-foreground">{department.description}</p>
              </div>
            </div>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <p className="text-sm font-semibold text-muted-foreground">
                {department.doctorCount ?? 0} {department.doctorCount === 1 ? "doctor" : "doctors"}
              </p>
              <div className="flex items-center gap-3">
                <DepartmentActiveSwitch department={department} />
                <DepartmentDialog department={department} icons={icons} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
