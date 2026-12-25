import {
  CalendarClockIcon,
  CalendarDaysIcon,
  ClipboardListIcon,
  HeartIcon,
  LayersIcon,
  LayoutDashboardIcon,
  LifeBuoyIcon,
  type LucideIcon,
  ReceiptTextIcon,
  StethoscopeIcon,
  UserCogIcon,
  UsersIcon,
} from "lucide-react";

export type Role = "patient" | "operator" | "admin";

export type SignUpRole = "patient" | "operator";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export const roleLabels: Record<Role, string> = {
  patient: "Patient",
  operator: "Doctor",
  admin: "Admin",
};

export function isRole(role: unknown): role is Role {
  return role === "patient" || role === "operator" || role === "admin";
}

const profileItem: NavItem = {
  href: "/dashboard/profile",
  label: "Profile settings",
  icon: UserCogIcon,
};

export const dashboardNav: Record<Role, NavItem[]> = {
  patient: [
    { href: "/dashboard/patient", label: "Overview", icon: LayoutDashboardIcon },
    {
      href: "/dashboard/patient/appointments",
      label: "My appointments",
      icon: CalendarDaysIcon,
    },
    {
      href: "/dashboard/patient/payments",
      label: "Payment history",
      icon: ReceiptTextIcon,
    },
    { href: "/dashboard/patient/saved", label: "Saved doctors", icon: HeartIcon },
    profileItem,
  ],
  operator: [
    { href: "/dashboard/operator", label: "Overview", icon: LayoutDashboardIcon },
    {
      href: "/dashboard/operator/profile",
      label: "Doctor profile",
      icon: StethoscopeIcon,
    },
    {
      href: "/dashboard/operator/slots",
      label: "Schedule and slots",
      icon: CalendarClockIcon,
    },
    {
      href: "/dashboard/operator/queue",
      label: "Patient queue",
      icon: ClipboardListIcon,
    },
    profileItem,
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboardIcon },
    {
      href: "/dashboard/admin/doctors",
      label: "Doctor verification",
      icon: StethoscopeIcon,
    },
    { href: "/dashboard/admin/users", label: "Users and roles", icon: UsersIcon },
    {
      href: "/dashboard/admin/departments",
      label: "Departments",
      icon: LayersIcon,
    },
    {
      href: "/dashboard/admin/bookings",
      label: "All bookings",
      icon: CalendarDaysIcon,
    },
    {
      href: "/dashboard/admin/transactions",
      label: "Transaction audit",
      icon: ReceiptTextIcon,
    },
    { href: "/dashboard/admin/tickets", label: "Support tickets", icon: LifeBuoyIcon },
    profileItem,
  ],
};

export const appointmentsLink: Record<Role, { href: string; label: string }> = {
  patient: { href: "/dashboard/patient/appointments", label: "My appointments" },
  operator: { href: "/dashboard/operator/queue", label: "Schedule queue" },
  admin: { href: "/dashboard/admin/bookings", label: "All bookings" },
};

export function getActiveHref(pathname: string, items: NavItem[]) {
  return items
    .filter(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    )
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
}
