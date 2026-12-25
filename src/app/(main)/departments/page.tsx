import type { Metadata } from "next";
import { Building2Icon, LayersIcon } from "lucide-react";
import { ClinicCard } from "@/components/site/clinic-card";
import { DepartmentCard } from "@/components/home/department-card";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { getClinics, getDepartments } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Clinics & Departments",
  description: "Browse medical departments and partner clinics across Bangladesh on CareSync.",
};

const container = "mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16";

export default async function DepartmentsPage() {
  const [departments, clinics] = await Promise.all([getDepartments(), getClinics()]);

  return (
    <>
      <PageHero
        title="Clinics and departments"
        description="Start with the kind of care you need, or find a clinic close to home."
      />
      <section className={container}>
        <SectionHeading title="Departments" description="Each department lists its approved doctors and their open slots." />
        {departments?.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map((department, index) => (
              <Reveal key={department.id} delay={(index % 3) * 0.08} className="h-full">
                <DepartmentCard department={department} />
              </Reveal>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={LayersIcon}
            title="Departments could not be loaded"
            description="Please refresh the page in a moment."
          />
        )}
      </section>
      <section className="bg-card">
        <div className={container}>
          <SectionHeading title="Partner clinics" description="Clinics where CareSync doctors see patients in person." />
          {clinics?.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {clinics.map((clinic) => (
                <ClinicCard key={`${clinic.name}-${clinic.city}`} clinic={clinic} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Building2Icon}
              title="Clinics could not be loaded"
              description="Please refresh the page in a moment."
            />
          )}
        </div>
      </section>
    </>
  );
}
