"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { BadgeCheckIcon, CalendarCheckIcon, StarIcon } from "lucide-react";
import { HeroSearch } from "@/components/home/hero-search";
import { DoctorPhoto } from "@/components/doctors/doctor-photo";
import { doctorName } from "@/lib/format";
import type { Doctor, SiteStats } from "@/lib/types";

const popular = [
  { label: "Cardiology", href: "/doctors?department=cardiology" },
  { label: "Child care", href: "/doctors?department=pediatrics" },
  { label: "Skin problems", href: "/doctors?department=dermatology" },
  { label: "Back pain", href: "/doctors?search=back%20pain" },
];

export function Hero({ doctors, stats }: { doctors: Doctor[]; stats: SiteStats | null }) {
  const reduceMotion = useReducedMotion();
  const enter = (delay: number) => ({
    initial: reduceMotion ? (false as const) : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, delay, ease: "easeOut" as const },
  });
  const float = (duration: number) =>
    reduceMotion
      ? {}
      : {
          animate: { y: [0, -9, 0] },
          transition: { duration, repeat: Infinity, ease: "easeInOut" as const },
        };
  const [main, second, third] = doctors;

  return (
    <section className="overflow-hidden bg-secondary">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:px-8 lg:py-20">
        <div className="min-w-0 space-y-6">
          <motion.h1 {...enter(0)} className="text-4xl leading-[1.08] sm:text-5xl lg:text-6xl">
            See the right specialist, at a time that suits you
          </motion.h1>
          <motion.p {...enter(0.1)} className="max-w-xl text-lg text-muted-foreground">
            Search doctors across Bangladesh, pick an open slot and pay securely. Visit the clinic or consult online.
          </motion.p>
          <motion.div {...enter(0.2)}>
            <HeroSearch />
          </motion.div>
          <motion.div {...enter(0.3)} className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-muted-foreground">Popular:</span>
            {popular.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="rounded-full bg-card px-3.5 py-1.5 font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                {item.label}
              </Link>
            ))}
          </motion.div>
        </div>

        {main && (
          <motion.div {...enter(0.25)} className="relative mx-auto w-full max-w-md pb-6 lg:max-w-none">
            <div className="grid grid-cols-[1.5fr_1fr] gap-4">
              <Link
                href={`/doctors/${main.id}`}
                aria-label={`View ${doctorName(main.name)}`}
                className="row-span-2 block overflow-hidden rounded-[2rem] shadow-lg shadow-primary/15"
              >
                <DoctorPhoto name={main.name} photo={main.photo} className="aspect-3/4 size-full rounded-none text-5xl" />
              </Link>
              {[second, third].filter(Boolean).map((doctor) => (
                <Link
                  key={doctor.id}
                  href={`/doctors/${doctor.id}`}
                  aria-label={`View ${doctorName(doctor.name)}`}
                  className="block overflow-hidden rounded-[2rem] shadow-lg shadow-primary/15"
                >
                  <DoctorPhoto name={doctor.name} photo={doctor.photo} className="size-full rounded-none text-3xl" />
                </Link>
              ))}
            </div>

            <motion.div
              {...float(5)}
              className="absolute bottom-0 left-3 flex items-center gap-3 rounded-2xl bg-card py-3 pr-5 pl-3 shadow-lg shadow-primary/15 sm:-left-5"
            >
              <span className="flex size-10 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                <BadgeCheckIcon className="size-5" />
              </span>
              <span className="leading-tight">
                <span className="block text-sm font-extrabold">{doctorName(main.name)}</span>
                <span className="text-xs text-muted-foreground">{main.departmentName}, license checked</span>
              </span>
            </motion.div>

            {stats && stats.reviews > 0 && (
              <motion.div
                {...float(6)}
                className="absolute -top-4 right-2 flex items-center gap-2 rounded-2xl bg-card px-4 py-2.5 shadow-lg shadow-primary/15 lg:-right-3"
              >
                <StarIcon className="size-5 fill-sunshine text-sunshine" aria-hidden />
                <span className="text-sm font-extrabold">{stats.averageRating.toFixed(1)}</span>
                <span className="text-xs text-muted-foreground">from {stats.reviews} reviews</span>
              </motion.div>
            )}

            <motion.div
              {...float(7)}
              className="absolute right-0 -bottom-1 hidden items-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 sm:flex"
            >
              <CalendarCheckIcon className="size-4.5" />
              Online and in-person
            </motion.div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
