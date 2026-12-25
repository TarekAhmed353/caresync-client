import type { Metadata } from "next";
import { CalendarClockIcon, ClipboardListIcon, StethoscopeIcon } from "lucide-react";
import { AccountCard } from "@/components/dashboard/account-card";
import { PageHeader } from "@/components/dashboard/page-header";
import { QuickLinkCard } from "@/components/dashboard/quick-link-card";
import { requireRole } from "@/lib/dashboard-auth";

export const metadata: Metadata = { title: "Doctor dashboard" };

export default async function OperatorDashboardPage() {
  const user = await requireRole("operator");

  return (
    <>
      <PageHeader
        title={`Welcome, ${user.name.split(" ")[0]}`}
        description="Manage your doctor profile, consultation slots and patient queue."
      />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="md:col-span-2 lg:col-span-1">
          <AccountCard />
        </div>
        <QuickLinkCard
          href="/dashboard/operator/profile"
          title="Doctor profile"
          description="Add your department, qualifications and license for review."
          icon={StethoscopeIcon}
        />
        <QuickLinkCard
          href="/dashboard/operator/slots"
          title="Schedule and slots"
          description="Open consultation times for patients to book."
          icon={CalendarClockIcon}
        />
        <QuickLinkCard
          href="/dashboard/operator/queue"
          title="Patient queue"
          description="See who is booked, mark attendance and write prescriptions."
          icon={ClipboardListIcon}
        />
      </div>
    </>
  );
}
