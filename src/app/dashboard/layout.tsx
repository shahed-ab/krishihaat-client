import type { ReactNode } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { RouteGuard } from "@/components/RouteGuard";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <RouteGuard>
      <DashboardShell>{children}</DashboardShell>
    </RouteGuard>
  );
}
