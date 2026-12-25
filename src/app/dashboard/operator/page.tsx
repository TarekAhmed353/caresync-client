import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheckIcon, CalendarClockIcon, ClipboardListIcon, StarIcon, StethoscopeIcon, WalletIcon } from "lucide-react";
import { BarList } from "@/components/charts/bar-list";
import { MonthlyBarChart } from "@/components/charts/monthly-bar-chart";
import { PageHeader } from "@/components/dashboard/page-header";
import { QuickLinkCard } from "@/components/dashboard/quick-link-card";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/dashboard-auth";
import { formatTaka } from "@/lib/format";
import { serverApiFetch } from "@/lib/server-api";
import type { MonthlyPoint } from "@/lib/types";

export const metadata: Metadata = { title: "Doctor dashboard" };

type OperatorAnalytics = {
  totals: {
    revenue: number;
    paidBookings: number;
    appointments: number;
    completed: number;
    upcoming: number;
    averageRating: number;
    reviewCount: number;
  };
  monthly: MonthlyPoint[];
  ratings: { rating: number; count: number }[];
};

export default async function OperatorDashboardPage() {
  const user = await requireRole("operator");
  const { totals, monthly, ratings } = await serverApiFetch<OperatorAnalytics>("/api/analytics/operator");

  return (
    <>
      <PageHeader
        title={`Welcome, ${user.name.split(" ")[0]}`}
        description="Your earnings, appointments and patient feedback."
        action={
          <Button asChild className="h-11 font-bold">
            <Link href="/dashboard/operator/queue">Open patient queue</Link>
          </Button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total revenue" value={formatTaka(totals.revenue)} icon={WalletIcon} hint={`${totals.paidBookings} paid bookings`} />
        <StatCard label="Appointments" value={totals.appointments} icon={CalendarCheckIcon} hint={`${totals.completed} completed`} />
        <StatCard label="Patients to see" value={totals.upcoming} icon={CalendarClockIcon} />
        <StatCard
          label="Average rating"
          value={totals.reviewCount ? `${totals.averageRating.toFixed(1)} of 5` : "No reviews"}
          icon={StarIcon}
          hint={totals.reviewCount ? `${totals.reviewCount} reviews` : undefined}
        />
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <MonthlyBarChart data={monthly} metric="revenue" />
        <MonthlyBarChart data={monthly} metric="appointments" />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <BarList
          title="Patient feedback"
          description="How patients rated your consultations"
          empty="Ratings appear after your first review."
          items={ratings.map((item) => ({
            label: `${item.rating} ${item.rating === 1 ? "star" : "stars"}`,
            value: item.count,
            detail: `${item.count} ${item.count === 1 ? "review" : "reviews"}`,
          }))}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <QuickLinkCard
            href="/dashboard/operator/slots"
            title="Schedule and slots"
            description="Open consultation times for patients to book."
            icon={CalendarClockIcon}
          />
          <QuickLinkCard
            href="/dashboard/operator/profile"
            title="Doctor profile"
            description="Update your details, conditions and license."
            icon={StethoscopeIcon}
          />
          <div className="sm:col-span-2">
            <QuickLinkCard
              href="/dashboard/operator/queue"
              title="Patient queue"
              description="Mark attendance and write prescriptions."
              icon={ClipboardListIcon}
            />
          </div>
        </div>
      </div>
    </>
  );
}
