import { redirect } from "next/navigation";
import { isRole, type Role } from "@/lib/roles";
import { getSession } from "@/lib/session";

export async function requireDashboardUser() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.user.isSuspended) {
    redirect("/account-suspended");
  }

  if (session.user.roleChosen === false) {
    redirect("/choose-role");
  }

  if (!isRole(session.user.role)) {
    redirect("/");
  }

  return { ...session.user, role: session.user.role };
}

export async function requireRole(role: Role) {
  const user = await requireDashboardUser();

  if (user.role !== role) {
    redirect(`/dashboard/${user.role}`);
  }

  return user;
}
