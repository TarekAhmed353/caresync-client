import type { Metadata } from "next";
import Link from "next/link";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { Button } from "@/components/ui/button";
import { steps } from "@/lib/steps";

export const metadata: Metadata = {
  title: "How It Works",
  description: "How to find a doctor, book a slot, pay and get your consultation on CareSync.",
};

const container = "mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16";

const doctorSteps = [
  {
    title: "Create your profile",
    body: "Add your department, qualifications, BMDC registration number, clinic and fee, and upload your license.",
  },
  {
    title: "Get approved",
    body: "The CareSync admin team checks your license. Your profile becomes public only after approval.",
  },
  {
    title: "Open your slots",
    body: "Set the date, time, fee and mode. Overlapping slots are blocked, so your schedule stays clean.",
  },
  {
    title: "See your patients",
    body: "Read symptoms before the visit, mark attendance, write the prescription and follow your earnings.",
  },
];

const questions = [
  {
    question: "Can I cancel an appointment?",
    answer:
      "You can cancel a pending appointment yourself from My appointments, before you pay. For a paid and confirmed appointment, please contact support as early as you can.",
  },
  {
    question: "How long is my slot held while I pay?",
    answer:
      "About 30 minutes. If the payment is not finished in that time, the slot opens again for other patients. You can use Pay now in your dashboard while the hold is active.",
  },
  {
    question: "What happens if two people book the same time?",
    answer: "Only the first booking gets the slot. The second person sees a message and can choose another time.",
  },
  {
    question: "How are doctors checked?",
    answer:
      "Every doctor sends a BMDC registration number and a license image. Our admin team reviews both before the doctor can take bookings.",
  },
  {
    question: "Who can see my symptoms and medical history?",
    answer: "Only you and the doctors you book with. They are never shown on public pages.",
  },
  {
    question: "Is the AI Health Assistant a doctor?",
    answer:
      "No. It suggests a department based on what you describe. It does not diagnose or prescribe. In an emergency, call 999.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        title="How CareSync works"
        description="From the first search to your prescription, here is what happens at each step."
      />
      <section className={container}>
        <ol className="grid gap-5 lg:grid-cols-2">
          {steps.map((step, index) => (
            <li key={step.title}>
              <Reveal delay={(index % 2) * 0.1} className="flex h-full gap-5 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                  <step.icon className="size-6" />
                </span>
                <div>
                  <h2 className="text-2xl">
                    {index + 1}. {step.title}
                  </h2>
                  <ul className="mt-4 space-y-3 text-muted-foreground">
                    {step.details.map((detail) => (
                      <li key={detail} className="flex gap-2.5">
                        <CheckIcon className="mt-1 size-4 shrink-0 text-primary" aria-hidden />
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
        <Button asChild className="mt-8 h-12 px-6 text-base font-bold">
          <Link href="/doctors">Find a specialist</Link>
        </Button>
      </section>

      <section className="bg-secondary">
        <div className={container}>
          <SectionHeading title="For doctors and clinics" description="Join as a doctor and take bookings online." />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {doctorSteps.map((step, index) => (
              <li key={step.title} className="rounded-2xl bg-card p-6">
                <h3 className="text-lg">
                  {index + 1}. {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
          <Button asChild variant="outline" className="mt-8 h-12 bg-card px-6 text-base font-bold">
            <Link href="/register">Join as a doctor</Link>
          </Button>
        </div>
      </section>

      <section className={container}>
        <SectionHeading title="Common questions" />
        <div className="max-w-3xl space-y-3">
          {questions.map((item) => (
            <details key={item.question} className="group rounded-2xl border border-border bg-card">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl p-5 text-lg font-bold [&::-webkit-details-marker]:hidden">
                {item.question}
                <ChevronDownIcon className="size-5 shrink-0 text-primary transition-transform group-open:rotate-180" />
              </summary>
              <p className="px-5 pb-5 leading-relaxed text-muted-foreground">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
