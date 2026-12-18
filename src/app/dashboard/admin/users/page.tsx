"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, Users as UsersIcon } from "lucide-react";
import { toast } from "sonner";
import { DataTable, type DataTableColumn } from "@/components/DataTable";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { getRoleLabel } from "@/lib/auth-helpers";
import { formatDate } from "@/lib/format";
import { adminService } from "@/services";
import type { User, UserRole } from "@/types";

const ROLE_FILTERS: { value: UserRole | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "user", label: "Users" },
  { value: "operator", label: "Operators" },
  { value: "admin", label: "Admins" },
];

const ROLE_BADGE_STYLES: Record<UserRole, string> = {
  user: "bg-status-paid/15 text-status-paid",
  operator: "bg-status-confirmed/15 text-status-confirmed",
  admin: "bg-status-pending/20 text-amber-800",
};

export default function ManageUsersPage() {
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await adminService.getUsers(roleFilter);
      setUsers(list);
    } finally {
      setIsLoading(false);
    }
  }, [roleFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function handleToggleVerify(target: User) {
    setBusyUserId(target._id);
    try {
      const updated = await adminService.toggleVerifyOperator(target._id);
      setUsers((prev) =>
        prev.map((u) => (u._id === updated._id ? updated : u))
      );
      toast.success(
        updated.isVerified
          ? `${updated.farmName || updated.name} verified`
          : `${updated.farmName || updated.name} unverified`
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update verification."
      );
    } finally {
      setBusyUserId(null);
    }
  }

  const query = search.trim().toLowerCase();
  const visibleUsers = query
    ? users.filter(
        (u) =>
          u.name.toLowerCase().includes(query) ||
          u.email.toLowerCase().includes(query) ||
          (u.farmName?.toLowerCase().includes(query) ?? false)
      )
    : users;

  function renderAvatar(row: User) {
    const initials = row.name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    return row.image ? (
      <img
        src={row.image}
        alt={row.name}
        className="size-9 rounded-full object-cover"
      />
    ) : (
      <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
        {initials}
      </span>
    );
  }

  const columns: DataTableColumn<User>[] = [
    {
      key: "photo",
      header: "Photo",
      render: (row) => renderAvatar(row),
    },
    {
      key: "name",
      header: "Name",
      render: (row) => (
        <div>
          <p className="font-semibold text-foreground">{row.name}</p>
          {row.farmName && (
            <p className="text-xs text-muted-foreground">{row.farmName}</p>
          )}
        </div>
      ),
    },
    {
      key: "email",
      header: "Email",
      render: (row) => (
        <span className="text-muted-foreground">{row.email}</span>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (row) => (
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            ROLE_BADGE_STYLES[row.role]
          }`}
        >
          {getRoleLabel(row.role)}
        </span>
      ),
    },
    {
      key: "district",
      header: "District",
      render: (row) => row.district,
    },
    {
      key: "createdAt",
      header: "Joined Date",
      render: (row) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
    {
      key: "isVerified",
      header: "Verification",
      render: (row) =>
        row.role === "operator" ? (
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              row.isVerified
                ? "bg-status-paid/15 text-status-paid"
                : "bg-status-pending/20 text-amber-800"
            }`}
          >
            {row.isVerified ? "Verified" : "Pending"}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      key: "action",
      header: "Action",
      render: (row) =>
        row.role === "operator" ? (
          <Button
            type="button"
            size="xs"
            variant={row.isVerified ? "outline" : "default"}
            disabled={busyUserId === row._id}
            onClick={() => handleToggleVerify(row)}
            className={
              row.isVerified
                ? "border-border text-foreground hover:bg-muted"
                : ""
            }
          >
            {busyUserId === row._id
              ? "Updating..."
              : row.isVerified
              ? "Unverify"
              : "Verify"}
          </Button>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold text-foreground">
          Manage Users
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Filter buyers, farm operators, and administrators, and verify operator
          accounts.
        </p>
      </div>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {ROLE_FILTERS.map((item) => {
            const active = roleFilter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setRoleFilter(item.value)}
                className={`rounded-button border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-muted"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="h-9 w-full rounded-button border border-input bg-card pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="h-80 animate-pulse rounded-card border border-border bg-card" />
      ) : (
        <DataTable
          columns={columns}
          data={visibleUsers}
          keyExtractor={(row) => row._id}
          mobileCardRender={(row) => (
            <div className="space-y-3 rounded-card border border-border bg-card p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {renderAvatar(row)}
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {row.name}
                    </p>
                    <p className="text-xs text-muted-foreground">{row.email}</p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    ROLE_BADGE_STYLES[row.role]
                  }`}
                >
                  {getRoleLabel(row.role)}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs text-muted-foreground">
                <span>
                  {row.district} · Joined {formatDate(row.createdAt)}
                </span>
                {row.role === "operator" && (
                  <Button
                    type="button"
                    size="xs"
                    variant={row.isVerified ? "outline" : "default"}
                    disabled={busyUserId === row._id}
                    onClick={() => handleToggleVerify(row)}
                    className={
                      row.isVerified
                        ? "border-border text-foreground hover:bg-muted"
                        : ""
                    }
                  >
                    {row.isVerified ? "Unverify" : "Verify"}
                  </Button>
                )}
              </div>
            </div>
          )}
          emptyState={
            <EmptyState
              icon={UsersIcon}
              title="No matching users"
              description="Try clearing your search query or switching the role filter."
              actionLabel="Show All Users"
              onAction={() => {
                setRoleFilter("all");
                setSearch("");
              }}
            />
          }
        />
      )}
    </div>
  );
}
