import { requireRole } from "@/lib/dashboard-auth";

export default async function RoleLayout({
  children,
}: LayoutProps<"/dashboard/patient">) {
  await requireRole("patient");
  return children;
}
