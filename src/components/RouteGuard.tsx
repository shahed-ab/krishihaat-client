"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/hooks/useSession";
import { getDashboardPath } from "@/lib/auth-helpers";
import type { UserRole } from "@/types";

interface RouteGuardProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

function getRequiredRolesForPath(
  pathname: string,
  explicitRoles?: UserRole[]
): UserRole[] | null {
  if (explicitRoles && explicitRoles.length > 0) {
    return explicitRoles;
  }
  if (pathname.startsWith("/dashboard/user")) return ["user"];
  if (pathname.startsWith("/dashboard/operator")) return ["operator"];
  if (pathname.startsWith("/dashboard/admin")) return ["admin"];
  if (pathname.startsWith("/payment")) return ["user"];
  return null;
}

export function RouteGuard({ children, allowedRoles }: RouteGuardProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading } = useSession();

  const requiredRoles = getRequiredRolesForPath(pathname, allowedRoles);
  const isWrongRole = Boolean(
    user && requiredRoles && !requiredRoles.includes(user.role)
  );
  const isDashboardRoot = pathname === "/dashboard";

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      const search =
        typeof window !== "undefined" ? window.location.search : "";
      const redirectTarget = `${pathname}${search}`;
      router.replace(`/login?redirect=${encodeURIComponent(redirectTarget)}`);
      return;
    }

    if (isDashboardRoot || isWrongRole) {
      router.replace(getDashboardPath(user.role));
    }
  }, [isLoading, user, pathname, isDashboardRoot, isWrongRole, router]);

  if (isLoading || !user || isDashboardRoot || isWrongRole) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-7xl flex-col gap-4 px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-8 w-56 animate-pulse rounded-button bg-muted" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-card border border-border bg-card"
            />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-card border border-border bg-card" />
      </div>
    );
  }

  return <>{children}</>;
}
