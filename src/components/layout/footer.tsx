import Link from "next/link";
import { MailIcon, MapPinIcon, PhoneIcon, SirenIcon } from "lucide-react";
import {
  FaFacebookF,
  FaLinkedinIn,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { Logo } from "@/components/shared/logo";
import { DEPARTMENTS } from "@/lib/departments";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Find Specialists" },
  { href: "/departments", label: "Clinics & Departments" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/ai-assistant", label: "AI Health Assistant" },
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact" },
];

const contactItems = [
  {
    icon: MailIcon,
    label: "support@caresync.com.bd",
    href: "mailto:support@caresync.com.bd",
  },
  { icon: PhoneIcon, label: "Hotline 09610 223344", href: "tel:+8809610223344" },
  {
    icon: SirenIcon,
    label: "Emergency: call 999",
    href: "tel:999",
  },
  {
    icon: MapPinIcon,
    label: "House 42, Road 11, Banani, Dhaka 1213",
    href: null,
  },
];

const socialLinks = [
  { href: "https://x.com", label: "X", icon: FaXTwitter },
  { href: "https://www.facebook.com", label: "Facebook", icon: FaFacebookF },
  { href: "https://www.linkedin.com", label: "LinkedIn", icon: FaLinkedinIn },
  { href: "https://www.youtube.com", label: "YouTube", icon: FaYoutube },
];

function FooterHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-5">
      <h2 className="text-sm font-extrabold text-foreground">{children}</h2>
      <span className="mt-2 block h-1 w-8 rounded-full bg-sunshine" />
    </div>
  );
}

const linkClass =
  "text-sm text-muted-foreground transition-colors hover:text-primary";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-8 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="sm:col-span-2 lg:col-span-4">
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Book verified specialists across Bangladesh, pick a time that
              suits you and pay securely in one place.
            </p>
            <ul className="mt-6 flex items-center gap-2">
              {socialLinks.map(({ href, label, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex size-10 items-center justify-center rounded-full border border-border bg-background text-primary transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    <Icon className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Quick links" className="lg:col-span-3">
            <FooterHeading>Quick links</FooterHeading>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Departments" className="lg:col-span-2">
            <FooterHeading>Departments</FooterHeading>
            <ul className="space-y-3">
              {DEPARTMENTS.map((department) => (
                <li key={department.slug}>
                  <Link
                    href={`/doctors?department=${department.slug}`}
                    className={linkClass}
                  >
                    {department.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <FooterHeading>Contact us</FooterHeading>
            <ul className="space-y-3">
              {contactItems.map(({ icon: Icon, label, href }) => (
                <li key={label} className="flex items-start gap-3">
                  <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                  {href ? (
                    <a href={href} className={linkClass}>
                      {label}
                    </a>
                  ) : (
                    <span className="text-sm text-muted-foreground">
                      {label}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 rounded-2xl bg-muted p-4 text-sm leading-relaxed text-muted-foreground">
          <span className="font-bold text-foreground">Health disclaimer: </span>
          CareSync helps you find and book doctors. Information on this site,
          including AI Health Assistant replies, is for general guidance only
          and does not replace a consultation with a qualified doctor. In an
          emergency, call 999 or go to the nearest hospital emergency
          department.
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-sm text-muted-foreground">
            &copy; {year} CareSync Health Ltd. All rights reserved.
          </p>
          <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <Link href="/privacy" className={linkClass}>
              Privacy policy
            </Link>
            <Link href="/terms" className={linkClass}>
              Terms of service
            </Link>
            <span>Made in Dhaka for patients across Bangladesh.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
