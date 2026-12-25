import Link from "next/link";
import { ArrowRightIcon, BotIcon, StethoscopeIcon } from "lucide-react";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { CountUp } from "@/components/home/count-up";
import { DepartmentCard } from "@/components/home/department-card";
import { Hero } from "@/components/home/hero";
import { TestimonialSlider } from "@/components/home/testimonial-slider";
import { EmptyState } from "@/components/shared/empty-state";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { Button } from "@/components/ui/button";
import { getDepartments, getDoctors, getStats, getTestimonials } from "@/lib/public-data";
import { steps } from "@/lib/steps";

const container = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

export default async function HomePage() {
  const [doctors, departments, stats, reviews] = await Promise.all([
    getDoctors("verified=true&sort=rating&limit=6"),
    getDepartments(),
    getStats(),
    getTestimonials(),
  ]);

  const metrics = stats
    ? [
        { label: "Consultations completed", value: stats.consultations },
        { label: "Patients who rated 4 stars or more", value: stats.satisfaction, decimals: 1, suffix: "%" },
        { label: "Approved specialists", value: stats.specialists },
        { label: "Partner clinics", value: stats.clinics },
      ]
    : [];

  return (
    <>
      <Hero doctors={doctors?.slice(0, 3) ?? []} stats={stats} />

      <section className={`${container} py-16 lg:py-20`}>
        <SectionHeading
          title="Featured specialists"
          description="Verified doctors with the best patient ratings right now."
          action={
            <Button asChild variant="outline" className="h-11 bg-card px-5 font-bold">
              <Link href="/doctors">
                See all doctors
                <ArrowRightIcon />
              </Link>
            </Button>
          }
        />
        {doctors?.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {doctors.map((doctor, index) => (
              <Reveal key={doctor.id} delay={(index % 3) * 0.08} className="h-full">
                <DoctorCard doctor={doctor} />
              </Reveal>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={StethoscopeIcon}
            title="Doctors could not be loaded"
            description="Please refresh the page in a moment."
          />
        )}
      </section>

      {departments && departments.length > 0 && (
        <section className="bg-card py-16 lg:py-20">
          <div className={container}>
            <SectionHeading
              title="Browse by department"
              description="Choose a department to see its doctors, fees and open slots."
            />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {departments.map((department, index) => (
                <Reveal key={department.id} delay={(index % 3) * 0.08} className="h-full">
                  <DepartmentCard department={department} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={`${container} py-16 lg:py-20`}>
        <SectionHeading
          title="How CareSync works"
          description="Four steps from search to prescription."
          action={
            <Button asChild variant="outline" className="h-11 bg-card px-5 font-bold">
              <Link href="/how-it-works">
                Read the details
                <ArrowRightIcon />
              </Link>
            </Button>
          }
        />
        <ol className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title}>
              <Reveal delay={index * 0.1}>
                <div className="flex items-center gap-3">
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                    <step.icon className="size-6" />
                  </span>
                  <span className="h-1 flex-1 rounded-full bg-secondary" aria-hidden />
                </div>
                <h3 className="mt-4 text-xl">
                  {index + 1}. {step.title}
                </h3>
                <p className="mt-1.5 text-muted-foreground">{step.short}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {(metrics.length > 0 || reviews.length > 0) && (
        <section className="bg-secondary py-16 lg:py-20">
          <div className={container}>
            <SectionHeading
              title="Trusted by patients"
              description="These numbers and reviews come from completed visits on CareSync."
            />
            <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
              {metrics.length > 0 && (
                <dl className="grid grid-cols-2 gap-4">
                  {metrics.map((metric) => (
                    <div key={metric.label} className="flex flex-col-reverse justify-end gap-1 rounded-3xl bg-card p-5 sm:p-6">
                      <dt className="text-sm text-muted-foreground">{metric.label}</dt>
                      <dd className="text-3xl font-extrabold text-primary sm:text-4xl">
                        <CountUp value={metric.value} decimals={metric.decimals} suffix={metric.suffix} />
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {reviews.length > 0 && <TestimonialSlider reviews={reviews} />}
            </div>
          </div>
        </section>
      )}

      <section className={`${container} py-16 lg:py-20`}>
        <Reveal className="flex flex-col gap-6 rounded-3xl bg-primary p-8 text-primary-foreground sm:p-12 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-3xl sm:text-4xl">Not sure which doctor you need?</h2>
            <p className="text-lg opacity-90">
              Tell the AI Health Assistant how you feel. It suggests a department and shows doctors you can book. It is
              guidance only, not a diagnosis.
            </p>
          </div>
          <Button asChild className="h-12 shrink-0 bg-card px-6 text-base font-bold text-primary hover:bg-card/90">
            <Link href="/ai-assistant">
              <BotIcon />
              Ask the assistant
            </Link>
          </Button>
        </Reveal>
      </section>
    </>
  );
}
