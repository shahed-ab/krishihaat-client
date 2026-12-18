import type { UserRole } from "@/types";

const DASHBOARD_PATHS: Record<UserRole, string> = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

const ROLE_LABELS: Record<UserRole, string> = {
  user: "Buyer",
  operator: "Operator",
  admin: "Admin",
};

export function getDashboardPath(role: UserRole): string {
  return DASHBOARD_PATHS[role] ?? "/dashboard/user";
}

export function getRoleLabel(role: UserRole): string {
  return ROLE_LABELS[role] ?? "Buyer";
}
