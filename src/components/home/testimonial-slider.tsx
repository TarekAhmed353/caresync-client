"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, StarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DoctorPhoto } from "@/components/doctors/doctor-photo";
import { doctorName } from "@/lib/format";
import type { Testimonial } from "@/lib/types";
import { cn } from "@/lib/utils";

export function TestimonialSlider({ reviews }: { reviews: Testimonial[] }) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = reviews.length;

  useEffect(() => {
    if (paused || reduceMotion || count < 2) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % count), 6000);
    return () => clearInterval(timer);
  }, [paused, reduceMotion, count, index]);

  const review = reviews[index];
  if (!review) return null;
  const move = (step: number) => setIndex((current) => (current + step + count) % count);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Patient feedback"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="flex h-full flex-col rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-9"
    >
      <div className="min-h-60 flex-1 sm:min-h-52">
        <AnimatePresence mode="wait" initial={false}>
          <motion.figure
            key={review.id}
            initial={reduceMotion ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, x: -24 }}
            transition={{ duration: 0.28 }}
            className="space-y-5"
          >
            <div className="flex gap-1" role="img" aria-label={`${review.rating} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((value) => (
                <StarIcon
                  key={value}
                  aria-hidden
                  className={value <= review.rating ? "size-5 fill-sunshine text-sunshine" : "size-5 text-border"}
                />
              ))}
            </div>
            <blockquote className="text-xl leading-relaxed font-semibold sm:text-2xl">{review.comment}</blockquote>
            <figcaption className="flex items-center gap-3">
              <DoctorPhoto
                name={review.patientName}
                photo={review.patientImage ?? null}
                className="size-11 rounded-full text-sm"
              />
              <span>
                <span className="block font-extrabold">{review.patientName}</span>
                <span className="text-sm text-muted-foreground">
                  Saw {doctorName(review.doctorName)}, {review.departmentName}
                </span>
              </span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
      {count > 1 && (
        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex">
            {reviews.map((item, position) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Show review ${position + 1}`}
                aria-current={position === index}
                onClick={() => setIndex(position)}
                className="flex h-8 items-center px-1"
              >
                <span
                  className={cn(
                    "block h-2 rounded-full transition-all",
                    position === index ? "w-6 bg-primary" : "w-2 bg-border",
                  )}
                />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" className="size-11" aria-label="Previous review" onClick={() => move(-1)}>
              <ChevronLeftIcon className="size-5" />
            </Button>
            <Button variant="outline" size="icon" className="size-11" aria-label="Next review" onClick={() => move(1)}>
              <ChevronRightIcon className="size-5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
