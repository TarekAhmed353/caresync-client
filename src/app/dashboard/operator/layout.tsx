import { requireRole } from "@/lib/dashboard-auth";

export default async function RoleLayout({
  children,
}: LayoutProps<"/dashboard/operator">) {
  await requireRole("operator");
  return children;
}
