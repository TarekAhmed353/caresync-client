import type { Metadata } from "next";
import { LegalPage } from "@/components/shared/legal-page";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "The rules for using CareSync as a patient or a doctor.",
};

const sections = [
  {
    title: "Using CareSync",
    body: [
      "CareSync helps patients in Bangladesh find specialist doctors, book consultation slots and pay online. By creating an account you agree to give true information and to keep your password private.",
    ],
  },
  {
    title: "Not for emergencies",
    body: [
      "CareSync is not an emergency service. If you have chest pain, trouble breathing, signs of a stroke, heavy bleeding or thoughts of harming yourself, call 999 or go to the nearest hospital emergency department now.",
    ],
  },
  {
    title: "Medical advice",
    body: [
      "Doctors on CareSync are responsible for the advice and prescriptions they give. Content on the website, including AI Health Assistant replies, is general information and does not replace a consultation with a qualified doctor.",
    ],
  },
  {
    title: "Doctors",
    body: [
      "Doctors must hold a valid BMDC registration and upload a genuine license for review. Only approved doctors appear in search and can be booked. CareSync may reject or suspend a doctor listing if details cannot be verified or if patients are put at risk.",
    ],
  },
  {
    title: "Bookings, payments and cancellation",
    body: [
      "A slot is held for a short time while you pay. If payment is not completed in time, the hold is released and the slot opens for other patients.",
      "You can cancel a pending appointment before payment from your dashboard. Once a consultation is paid and confirmed, contact support for any change.",
    ],
  },
  {
    title: "Fair use",
    body: [
      "Do not misuse the platform, book slots you do not intend to attend, post false reviews or try to access other people's information. We may suspend accounts that break these rules.",
    ],
  },
  {
    title: "Contact",
    body: [
      "Questions about these terms can be sent to support@caresync.com.bd or to our hotline 09610 223344.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of service"
      intro="These terms explain how patients and doctors may use CareSync."
      updated="26 December 2026"
      sections={sections}
    />
  );
}
