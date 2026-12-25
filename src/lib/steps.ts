import { CalendarCheckIcon, CreditCardIcon, SearchIcon, type LucideIcon, VideoIcon } from "lucide-react";

export type Step = { icon: LucideIcon; title: string; short: string; details: string[] };

export const steps: Step[] = [
  {
    icon: SearchIcon,
    title: "Find a doctor",
    short: "Search by department, condition, city or fee and compare ratings.",
    details: [
      "Filter by department, city and consultation fee.",
      "Read qualifications, experience and reviews from patients who completed a visit.",
      "Not sure which department you need? Ask the AI Health Assistant.",
    ],
  },
  {
    icon: CalendarCheckIcon,
    title: "Pick a slot",
    short: "Choose an open time for a clinic visit or an online consultation.",
    details: [
      "Only times that are really open are shown, in Dhaka time.",
      "Describe your symptoms so the doctor can prepare.",
      "We hold the slot for you while you pay, so nobody else can take it.",
    ],
  },
  {
    icon: CreditCardIcon,
    title: "Pay instantly",
    short: "Pay the consultation fee by card. Your booking is confirmed right away.",
    details: [
      "Card payments are handled by Stripe. We never see your card number.",
      "You pay the exact fee shown on the slot.",
      "Download a PDF receipt from your payment history.",
    ],
  },
  {
    icon: VideoIcon,
    title: "Get your consultation",
    short: "See the doctor, then download your prescription and notes.",
    details: [
      "Follow the status from confirmed to completed in your dashboard.",
      "Download the prescription and consultation notes as a PDF.",
      "Leave a review to help the next patient choose.",
    ],
  },
];
