import type { Metadata } from "next";
import { UsersIcon } from "lucide-react";
import { type AdminUser, AdminUserActions } from "@/components/admin/admin-user-actions";
import { FilterTabs, withParams } from "@/components/dashboard/filter-tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { Pager } from "@/components/dashboard/pager";
import { SearchBox } from "@/components/dashboard/search-box";
import { RoleBadge, UserAvatar } from "@/components/layout/user-menu";
import { EmptyState } from "@/components/shared/empty-state";
import { requireRole } from "@/lib/dashboard-auth";
import { formatDhakaDate } from "@/lib/format";
import { serverApiFetch } from "@/lib/server-api";
import type { Paginated } from "@/lib/types";

export const metadata: Metadata = { title: "Users and roles" };

const tabs = [
  { label: "All", value: "all" },
  { label: "Patients", value: "patient" },
  { label: "Doctors", value: "operator" },
  { label: "Admins", value: "admin" },
];

type UsersResponse = Paginated<AdminUser> & { counts: Record<string, number> };

export default async function AdminUsersPage({ searchParams }: PageProps<"/dashboard/admin/users">) {
  const admin = await requireRole("admin");
  const params = await searchParams;
  const role = typeof params.role === "string" ? params.role : "all";
  const search = typeof params.search === "string" ? params.search : "";
  const page = typeof params.page === "string" ? params.page : "1";

  const query = new URLSearchParams({ page, limit: "12" });
  if (role !== "all") query.set("role", role);
  if (search) query.set("search", search);

  const data = await serverApiFetch<UsersResponse>(`/api/admin/users?${query}`);
  const current = new URLSearchParams();
  if (role !== "all") current.set("role", role);
  if (search) current.set("search", search);
  const base = "/dashboard/admin/users";
  const total = Object.values(data.counts).reduce((sum, value) => sum + value, 0);

  return (
    <>
      <PageHeader
        title="Users and roles"
        description="Change a user's role or suspend an account. Suspended users are logged out straight away."
      />
      <div className="mb-6 flex flex-col gap-4">
        <SearchBox placeholder="Search by name or email" label="Search users" />
        <FilterTabs
          label="Filter by role"
          tabs={tabs.map((tab) => ({
            label: tab.label,
            href: withParams(base, current, { role: tab.value === "all" ? null : tab.value }),
            active: tab.value === role,
            count: tab.value === "all" ? total : (data.counts[tab.value] ?? 0),
          }))}
        />
      </div>

      {data.items.length === 0 ? (
        <EmptyState icon={UsersIcon} title="No users found" description="Try a different search or role." />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          {data.items.map((user) => (
            <li key={user.id} className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <UserAvatar user={user} className="size-11 shrink-0" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-bold">{user.name}</p>
                    <RoleBadge role={user.role} />
                    {user.isSuspended && (
                      <span className="rounded-full bg-destructive/12 px-2 py-0.5 text-xs font-bold text-destructive">
                        Suspended
                      </span>
                    )}
                    {user.roleChosen === false && (
                      <span className="rounded-full bg-warning px-2 py-0.5 text-xs font-bold text-warning-foreground">
                        Role not chosen
                      </span>
                    )}
                  </div>
                  <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                  <p className="text-xs text-muted-foreground">Joined {formatDhakaDate(user.createdAt)}</p>
                </div>
              </div>
              {user.id === admin.id ? (
                <p className="text-sm font-semibold text-muted-foreground">This is you</p>
              ) : (
                <AdminUserActions user={user} />
              )}
            </li>
          ))}
        </ul>
      )}

      <Pager
        page={data.page}
        totalPages={data.totalPages}
        hrefFor={(next) => {
          const pageParams = new URLSearchParams(current);
          pageParams.set("page", String(next));
          return `${base}?${pageParams}`;
        }}
      />
    </>
  );
}
