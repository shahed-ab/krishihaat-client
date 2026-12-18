import type { ReactNode } from "react";
import { RouteGuard } from "@/components/RouteGuard";

export default function PaymentLayout({ children }: { children: ReactNode }) {
  return <RouteGuard allowedRoles={["user"]}>{children}</RouteGuard>;
}
