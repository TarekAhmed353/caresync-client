import type { Metadata } from "next";
import { HeartPulseIcon, StethoscopeIcon, UsersIcon } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { requireRole } from "@/lib/dashboard-auth";
import { serverApiFetch } from "@/lib/server-api";

export const metadata: Metadata = { title: "Admin dashboard" };

type UsersResponse = { total: number };

async function countUsers(role?: string) {
  const query = role ? `?role=${role}&limit=1` : "?limit=1";
  const result = await serverApiFetch<UsersResponse>(`/api/admin/users${query}`);
  return result.total;
}

export default async function AdminDashboardPage() {
  await requireRole("admin");

  const [total, patients, doctors] = await Promise.all([
    countUsers(),
    countUsers("patient"),
    countUsers("operator"),
  ]);

  return (
    <>
      <PageHeader
        title="Platform overview"
        description="Review doctors, manage users and follow bookings and payments across CareSync."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total users" value={total} icon={UsersIcon} />
        <StatCard label="Patients" value={patients} icon={HeartPulseIcon} />
        <StatCard label="Doctors" value={doctors} icon={StethoscopeIcon} />
      </div>
    </>
  );
}
