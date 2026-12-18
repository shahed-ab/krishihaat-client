import type { ReactNode } from "react";
import { RouteGuard } from "@/components/RouteGuard";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <RouteGuard>{children}</RouteGuard>;
}
