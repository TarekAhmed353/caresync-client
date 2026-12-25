import type { Metadata } from "next";
import { LegalPage } from "@/components/shared/legal-page";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How CareSync collects, uses and protects your personal and health information.",
};

const sections = [
  {
    title: "What we collect",
    body: [
      "When you create an account we store your name, email address, account type (patient or doctor) and, if you add one, your profile photo, phone number and a short bio.",
      "When you book an appointment we store the doctor, the time slot, the consultation mode and the symptoms you describe. Patients can also add medical history to their profile.",
      "If you send a message from the contact page we store your name, email address and message so our support team can help you.",
      "Doctors add professional details such as department, qualifications, BMDC registration number, clinic and a license image for verification.",
    ],
  },
  {
    title: "Signing in with Google",
    body: [
      "If you choose Continue with Google, Google shares your name, email address and profile photo with us. We never receive your Google password and we do not read anything else from your Google account.",
    ],
  },
  {
    title: "Health information",
    body: [
      "Your symptoms, medical history, prescriptions and consultation notes are visible only to you, to the doctors you book with, and to CareSync admins when needed to resolve a problem.",
      "Doctor license images are shown only to that doctor and to CareSync admins. They are never shown on public pages.",
    ],
  },
  {
    title: "AI Health Assistant",
    body: [
      "Messages you send to the AI Health Assistant are passed to Google Gemini to generate a reply. Do not include your name, phone number or other details that identify you. Replies are general guidance only and are not a diagnosis.",
    ],
  },
  {
    title: "Payments",
    body: [
      "Consultation payments are handled by Stripe. Your card details go straight to Stripe and never reach our servers. We keep a record of each payment: the amount, the date, the appointment and whether it was paid.",
    ],
  },
  {
    title: "Photos and cookies",
    body: [
      "Profile photos and license images are stored with ImgBB, an image hosting service.",
      "We use one sign-in cookie to keep you logged in and remember your light or dark theme in your browser. We do not use advertising or tracking cookies.",
    ],
  },
  {
    title: "Your choices",
    body: [
      "You can update your profile at any time from Profile settings. To delete your account and your data, email support@caresync.com.bd from the address you signed up with. We never sell your information.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      intro="This page explains what information CareSync collects, why we need it and who can see it."
      updated="26 December 2026"
      sections={sections}
    />
  );
}
