import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { MailIcon, MapPinIcon, PhoneIcon, SirenIcon } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { PageHero } from "@/components/site/page-hero";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact CareSync support, find our hotlines and office, or open a support ticket.",
};

const contacts = [
  {
    icon: PhoneIcon,
    title: "Support hotline",
    lines: [{ label: "09610 223344", href: "tel:+8809610223344" }],
    note: "Every day, 8 AM to 10 PM",
  },
  {
    icon: PhoneIcon,
    title: "Doctor and clinic support",
    lines: [{ label: "09610 223355", href: "tel:+8809610223355" }],
    note: "Sunday to Thursday, 9 AM to 6 PM",
  },
  {
    icon: MailIcon,
    title: "Email",
    lines: [{ label: "support@caresync.com.bd", href: "mailto:support@caresync.com.bd" }],
    note: "We read every message",
  },
  {
    icon: MapPinIcon,
    title: "Office",
    lines: [{ label: "House 42, Road 11, Banani, Dhaka 1213", href: null }],
    note: "Please call before you visit",
  },
];

async function getViewer() {
  try {
    const session = await getSession();
    return { name: session?.user.name ?? "", email: session?.user.email ?? "" };
  } catch (error) {
    unstable_rethrow(error);
    return { name: "", email: "" };
  }
}

export default async function ContactPage() {
  const viewer = await getViewer();

  return (
    <>
      <PageHero
        title="How can we help?"
        description="Ask about a booking, a payment or your account. You can call us or open a ticket here."
      />
      <section className="mx-auto w-full max-w-7xl space-y-8 px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col gap-4 rounded-3xl border border-destructive/40 bg-destructive/10 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <SirenIcon className="mt-0.5 size-8 shrink-0 text-destructive" aria-hidden />
            <div>
              <h2 className="text-xl">Medical emergency? Do not wait for a booking.</h2>
              <p className="mt-1 text-muted-foreground">
                Call 999 for an ambulance, or 16263 for the Shasthyo Batayon health line. Go to the nearest hospital
                emergency department if you can.
              </p>
            </div>
          </div>
          <a
            href="tel:999"
            className="inline-flex h-12 shrink-0 items-center justify-center rounded-2xl bg-destructive px-7 text-lg font-extrabold text-destructive-foreground"
          >
            Call 999
          </a>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <ContactForm defaultName={viewer.name} defaultEmail={viewer.email} />
          </div>
          <ul className="space-y-6 lg:py-4">
            {contacts.map((item) => (
              <li key={item.title} className="flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <item.icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-lg">{item.title}</h3>
                  {item.lines.map((line) =>
                    line.href ? (
                      <a key={line.label} href={line.href} className="block font-bold break-words text-primary hover:underline">
                        {line.label}
                      </a>
                    ) : (
                      <p key={line.label} className="font-bold">
                        {line.label}
                      </p>
                    ),
                  )}
                  <p className="text-sm text-muted-foreground">{item.note}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl">Find our office</h2>
          <iframe
            title="Map of Road 11, Banani, Dhaka"
            src="https://www.openstreetmap.org/export/embed.html?bbox=90.3975%2C23.7870%2C90.4135%2C23.7965&layer=mapnik&marker=23.7906%2C90.4055"
            loading="lazy"
            className="h-96 w-full rounded-3xl border border-border"
          />
          <a
            href="https://www.openstreetmap.org/?mlat=23.7906&mlon=90.4055#map=16/23.7906/90.4055"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-sm font-bold text-primary hover:underline"
          >
            Open a larger map
          </a>
        </div>
      </section>
    </>
  );
}
