import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheckIcon,
  Building2Icon,
  EyeIcon,
  FileLockIcon,
  HeartHandshakeIcon,
  MessageSquareHeartIcon,
  TargetIcon,
} from "lucide-react";
import { DoctorPhoto } from "@/components/doctors/doctor-photo";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { Button } from "@/components/ui/button";
import { doctorName } from "@/lib/format";
import { getClinics, getDoctors } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "About us",
  description: "The vision, mission, advisory team, partner clinics and clinical standards behind CareSync.",
};

const container = "mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16";

const standards = [
  {
    icon: BadgeCheckIcon,
    title: "Licensed doctors only",
    body: "Every doctor sends a BMDC registration number and license. Nobody can take bookings before our admin team approves them.",
  },
  {
    icon: FileLockIcon,
    title: "Private by default",
    body: "Symptoms, history and prescriptions are visible to the patient and the doctor they booked with. License images are never public.",
  },
  {
    icon: MessageSquareHeartIcon,
    title: "Reviews from real visits",
    body: "Only a patient with a completed consultation can review a doctor, and only once per visit.",
  },
  {
    icon: HeartHandshakeIcon,
    title: "Careful use of AI",
    body: "The AI Health Assistant points to a department. It does not diagnose, and it sends emergencies to 999.",
  },
];

export default async function AboutPage() {
  const [advisors, clinics] = await Promise.all([
    getDoctors("verified=true&sort=experience&limit=4"),
    getClinics(),
  ]);

  return (
    <>
      <PageHero
        title="Good care should be easy to reach"
        description="CareSync connects patients across Bangladesh with specialists, clear fees and appointment times they can count on."
      />

      <section className={`${container} grid gap-5 lg:grid-cols-2`}>
        <Reveal className="rounded-3xl border border-border bg-card p-7 shadow-sm sm:p-9">
          <EyeIcon className="size-9 text-primary" aria-hidden />
          <h2 className="mt-5 text-3xl">Our vision</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground sm:text-lg">
            A Bangladesh where a patient in Rangpur can reach the right specialist as easily as a patient in Dhanmondi,
            without long queues or unclear fees.
          </p>
        </Reveal>
        <Reveal delay={0.1} className="rounded-3xl border border-border bg-card p-7 shadow-sm sm:p-9">
          <TargetIcon className="size-9 text-primary" aria-hidden />
          <h2 className="mt-5 text-3xl">Our mission</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground sm:text-lg">
            To show open slots and fees honestly, keep payments and records safe, and give doctors simple tools so they
            can spend more time with patients.
          </p>
        </Reveal>
      </section>

      <section className="bg-secondary">
        <div className={container}>
          <SectionHeading
            title="Core clinical standards"
            description="The rules every doctor and every booking on CareSync follows."
          />
          <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {standards.map((item) => (
              <div key={item.title} className="flex gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-card text-primary">
                  <item.icon className="size-5.5" />
                </span>
                <div>
                  <h3 className="text-xl">{item.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-muted-foreground">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {advisors && advisors.length > 0 && (
        <section className={container}>
          <SectionHeading
            title="Healthcare advisory team"
            description="Senior CareSync doctors who guide our clinical standards."
          />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {advisors.map((doctor) => (
              <li key={doctor.id} className="h-full">
                <Link
                  href={`/doctors/${doctor.id}`}
                  className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-shadow hover:shadow-lg"
                >
                  <DoctorPhoto name={doctor.name} photo={doctor.photo} className="aspect-square w-full rounded-none text-5xl" />
                  <span className="block p-5">
                    <span className="block text-lg font-extrabold">{doctorName(doctor.name)}</span>
                    <span className="block text-sm font-bold text-primary">{doctor.departmentName}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {doctor.experienceYears} years of experience
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {clinics && clinics.length > 0 && (
        <section className="bg-card">
          <div className={container}>
            <SectionHeading title="Partner medical centers" description="Where our doctors see patients in person." />
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              {clinics.map((clinic) => (
                <li key={`${clinic.name}-${clinic.city}`} className="flex items-start gap-3">
                  <Building2Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                  <span>
                    <span className="block font-bold">{clinic.name}</span>
                    <span className="text-sm text-muted-foreground">{clinic.city}</span>
                  </span>
                </li>
              ))}
            </ul>
            <Button asChild variant="outline" className="mt-9 h-11 px-5 font-bold">
              <Link href="/departments">See clinics and departments</Link>
            </Button>
          </div>
        </section>
      )}
    </>
  );
}
