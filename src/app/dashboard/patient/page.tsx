import type { Metadata } from "next";
import { BotIcon, CalendarDaysIcon, SearchIcon } from "lucide-react";
import { AccountCard } from "@/components/dashboard/account-card";
import { PageHeader } from "@/components/dashboard/page-header";
import { QuickLinkCard } from "@/components/dashboard/quick-link-card";
import { requireRole } from "@/lib/dashboard-auth";

export const metadata: Metadata = { title: "Patient dashboard" };

export default async function PatientDashboardPage() {
  const user = await requireRole("patient");

  return (
    <>
      <PageHeader
        title={`Hello, ${user.name.split(" ")[0]}`}
        description="Book a specialist, follow your appointments and keep your payment receipts in one place."
      />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="md:col-span-2 lg:col-span-1">
          <AccountCard />
        </div>
        <QuickLinkCard
          href="/doctors"
          title="Find a specialist"
          description="Search by department, city or fee and pick an open slot."
          icon={SearchIcon}
        />
        <QuickLinkCard
          href="/dashboard/patient/appointments"
          title="My appointments"
          description="See upcoming and past visits and their status."
          icon={CalendarDaysIcon}
        />
        <QuickLinkCard
          href="/ai-assistant"
          title="AI Health Assistant"
          description="Describe your symptoms and see which department fits."
          icon={BotIcon}
        />
      </div>
    </>
  );
}
