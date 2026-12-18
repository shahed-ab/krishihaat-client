"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  ReceiptText,
  ShoppingBag,
  ShoppingBasket,
  Sprout,
  User as UserIcon,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useSession } from "@/hooks/useSession";
import { getRoleLabel } from "@/lib/auth-helpers";
import type { UserRole } from "@/types";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

const MENU_BY_ROLE: Record<UserRole, NavItem[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutGrid, exact: true },
    { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
    {
      href: "/dashboard/user/payments",
      label: "Payment History",
      icon: ReceiptText,
    },
    { href: "/dashboard/profile", label: "Profile", icon: UserIcon },
  ],
  operator: [
    {
      href: "/dashboard/operator",
      label: "Overview",
      icon: LayoutGrid,
      exact: true,
    },
    {
      href: "/dashboard/operator/add-batch",
      label: "Add Batch",
      icon: PlusCircle,
    },
    {
      href: "/dashboard/operator/my-batches",
      label: "My Batches",
      icon: Package,
    },
    { href: "/dashboard/profile", label: "Profile", icon: UserIcon },
  ],
  admin: [
    {
      href: "/dashboard/admin",
      label: "Overview",
      icon: LayoutGrid,
      exact: true,
    },
    { href: "/dashboard/admin/crops", label: "Manage Crops", icon: Sprout },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/batches", label: "All Batches", icon: Package },
    {
      href: "/dashboard/admin/transactions",
      label: "Transactions",
      icon: CreditCard,
    },
    { href: "/dashboard/profile", label: "Profile", icon: UserIcon },
  ],
};

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useSession();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (!user) return null;

  const menuItems = MENU_BY_ROLE[user.role] ?? MENU_BY_ROLE.user;

  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  function isItemActive(item: NavItem): boolean {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  function renderNavItems(isCollapsed: boolean) {
    return (
      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Dashboard">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={isCollapsed ? item.label : undefined}
              className={`flex items-center gap-3 rounded-button px-3 py-2.5 text-sm transition-colors ${
                active
                  ? "bg-white/15 font-semibold text-white"
                  : "font-medium text-white/80 hover:bg-white/10 hover:text-white"
              } ${isCollapsed ? "justify-center px-2" : ""}`}
            >
              <Icon className="size-4 shrink-0" />
              {!isCollapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 flex-col bg-primary text-primary-foreground transition-all duration-200 md:flex ${
          collapsed ? "w-[72px]" : "w-64"
        }`}
      >
        <div
          className={`flex h-16 items-center border-b border-white/15 px-4 ${
            collapsed ? "justify-center" : "justify-between"
          }`}
        >
          {!collapsed && (
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-white"
            >
              <span className="flex size-8 items-center justify-center rounded-button bg-white/15">
                <ShoppingBasket className="size-4" />
              </span>
              <span className="font-heading text-lg font-bold tracking-tight">
                KrishiHaat
              </span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="rounded-button p-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <PanelLeftClose className="size-4" />
            )}
          </button>
        </div>

        {renderNavItems(collapsed)}

        <div className="border-t border-white/15 p-3">
          <button
            type="button"
            onClick={logout}
            title={collapsed ? "Logout" : undefined}
            className={`flex w-full items-center gap-3 rounded-button px-3 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white ${
              collapsed ? "justify-center px-2" : ""
            }`}
          >
            <LogOut className="size-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col bg-primary text-primary-foreground shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-white/15 px-4">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2 text-white"
              >
                <span className="flex size-8 items-center justify-center rounded-button bg-white/15">
                  <ShoppingBasket className="size-4" />
                </span>
                <span className="font-heading text-lg font-bold tracking-tight">
                  KrishiHaat
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close sidebar"
                className="rounded-button p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>

            {renderNavItems(false)}

            <div className="border-t border-white/15 p-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  logout();
                }}
                className="flex w-full items-center gap-3 rounded-button px-3 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
              >
                <LogOut className="size-4 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar"
              className="inline-flex size-9 items-center justify-center rounded-button border border-border text-foreground hover:bg-muted md:hidden"
            >
              <Menu className="size-4" />
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80"
            >
              <ArrowLeft className="size-4" />
              <span>Back to Home</span>
            </Link>
          </div>

          <Link
            href="/dashboard/profile"
            className="flex items-center gap-2.5 rounded-button px-2 py-1 transition-colors hover:bg-muted"
          >
            {user.image ? (
              <img
                src={user.image}
                alt={user.name}
                className="size-8 rounded-full object-cover"
              />
            ) : (
              <span className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {initials}
              </span>
            )}
            <span className="hidden text-sm font-medium text-foreground sm:inline">
              {user.name}
            </span>
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
              {getRoleLabel(user.role)}
            </span>
            {user.role === "operator" && (
              <span
                className={`hidden rounded-full px-2.5 py-0.5 text-xs font-semibold sm:inline-flex ${
                  user.isVerified
                    ? "bg-status-paid/15 text-status-paid"
                    : "bg-status-pending/20 text-amber-800"
                }`}
              >
                {user.isVerified ? "Verified" : "Pending"}
              </span>
            )}
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
