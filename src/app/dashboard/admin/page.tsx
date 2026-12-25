import type { Metadata } from "next";
import { CalendarClockIcon, StethoscopeIcon, UsersIcon, WalletIcon } from "lucide-react";
import { BarList } from "@/components/charts/bar-list";
import { MonthlyBarChart } from "@/components/charts/monthly-bar-chart";
import { PageHeader } from "@/components/dashboard/page-header";
import { QuickLinkCard } from "@/components/dashboard/quick-link-card";
import { StatCard } from "@/components/dashboard/stat-card";
import { requireRole } from "@/lib/dashboard-auth";
import { formatTaka } from "@/lib/format";
import { serverApiFetch } from "@/lib/server-api";
import type { MonthlyPoint } from "@/lib/types";

export const metadata: Metadata = { title: "Admin dashboard" };

type AdminAnalytics = {
  totals: {
    revenue: number;
    payments: number;
    users: number;
    patients: number;
    operators: number;
    activeAppointments: number;
    completedAppointments: number;
    pendingDoctors: number;
    approvedDoctors: number;
  };
  topDepartments: { department: string; bookings: number; revenue: number }[];
  monthly: MonthlyPoint[];
};

export default async function AdminDashboardPage() {
  await requireRole("admin");
  const { totals, topDepartments, monthly } = await serverApiFetch<AdminAnalytics>("/api/admin/analytics");

  return (
    <>
      <PageHeader title="Platform overview" description="Revenue, users, bookings and top specialties across CareSync." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total revenue" value={formatTaka(totals.revenue)} icon={WalletIcon} hint={`${totals.payments} payments`} />
        <StatCard
          label="Total users"
          value={totals.users}
          icon={UsersIcon}
          hint={`${totals.patients} patients, ${totals.operators} doctors`}
        />
        <StatCard
          label="Active appointments"
          value={totals.activeAppointments}
          icon={CalendarClockIcon}
          hint={`${totals.completedAppointments} completed`}
        />
        <StatCard
          label="Listed doctors"
          value={totals.approvedDoctors}
          icon={StethoscopeIcon}
          hint={`${totals.pendingDoctors} waiting for review`}
        />
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <MonthlyBarChart data={monthly} metric="revenue" />
        <MonthlyBarChart data={monthly} metric="appointments" />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <BarList
          title="Top specialties"
          description="Departments with the most paid bookings"
          empty="Bookings will appear here."
          items={topDepartments.map((item) => ({
            label: item.department,
            value: item.bookings,
            detail: `${item.bookings} bookings, ${formatTaka(item.revenue)}`,
          }))}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <QuickLinkCard
            href="/dashboard/admin/doctors?status=pending"
            title="Review doctors"
            description={`${totals.pendingDoctors} applications are waiting.`}
            icon={StethoscopeIcon}
          />
          <QuickLinkCard
            href="/dashboard/admin/transactions"
            title="Transaction audit"
            description="Check every payment made through Stripe."
            icon={WalletIcon}
          />
        </div>
      </div>
    </>
  );
}
