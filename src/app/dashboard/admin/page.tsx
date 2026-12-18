"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Banknote, Package, Tractor, Users } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/format";
import { adminService } from "@/services";
import type { AdminOverview } from "@/services/adminService";
import type { User } from "@/types";

export default function AdminOverviewPage() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [pendingOperators, setPendingOperators] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [overviewData, operators] = await Promise.all([
        adminService.getAdminOverview(),
        adminService.getUsers("operator"),
      ]);
      setOverview(overviewData);
      setPendingOperators(operators.filter((op) => !op.isVerified));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleQuickVerify(operator: User) {
    setVerifyingId(operator._id);
    try {
      await adminService.toggleVerifyOperator(operator._id);
      toast.success(`${operator.farmName || operator.name} verified!`);
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to verify operator."
      );
    } finally {
      setVerifyingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold text-foreground">
          Admin Overview
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Platform-wide marketplace activity, crop category revenue, and
          operator verification queue.
        </p>
      </div>

      {isLoading || !overview ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-28 animate-pulse rounded-card border border-border bg-card"
              />
            ))}
          </div>
          <div className="h-96 animate-pulse rounded-card border border-border bg-card" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Users"
              value={overview.totalUsers}
              icon={Users}
            />
            <StatCard
              label="Total Operators"
              value={overview.totalOperators}
              icon={Tractor}
              hint={`${overview.pendingOperators} pending verification`}
            />
            <StatCard
              label="Total Batches"
              value={overview.totalBatches}
              icon={Package}
            />
            <StatCard
              label="Total Revenue (৳)"
              value={formatCurrency(overview.totalRevenue)}
              icon={Banknote}
            />
          </div>

          {/* Revenue by Crop Category Recharts BarChart */}
          <section className="rounded-card border border-border bg-card p-6 shadow-sm">
            <div>
              <h2 className="font-heading text-xl font-bold text-foreground">
                Revenue by Crop Category
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Gross pre-order volume across seasonal categories (in ৳ BDT)
              </p>
            </div>

            <div className="mt-6 h-80 w-full">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart
                  data={overview.revenueByCategory}
                  margin={{ top: 10, right: 16, left: 8, bottom: 8 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E4DFD2"
                  />
                  <XAxis
                    dataKey="category"
                    tick={{ fill: "#6B7A72", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#6B7A72", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val: number) =>
                      val >= 1000 ? `৳${Math.round(val / 1000)}k` : `৳${val}`
                    }
                  />
                  <Tooltip
                    cursor={{ fill: "#FBF7EE" }}
                    formatter={(value) => [
                      formatCurrency(Number(value ?? 0)),
                      "Revenue",
                    ]}
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      borderColor: "#E4DFD2",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="revenue" radius={[8, 8, 0, 0]} maxBarSize={56}>
                    {overview.revenueByCategory.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={index % 2 === 0 ? "#1F5C3A" : "#F5A524"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Pending Operator Verifications */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-foreground">
                Pending Operator Verifications
              </h2>
              <Link
                href="/dashboard/admin/users"
                className="text-xs font-semibold text-primary hover:underline"
              >
                View All Users
              </Link>
            </div>

            {pendingOperators.length === 0 ? (
              <div className="rounded-card border border-border bg-card p-6 text-center text-sm text-muted-foreground shadow-sm">
                All farmer group operators are currently verified.
              </div>
            ) : (
              <div className="divide-y divide-border rounded-card border border-border bg-card shadow-sm">
                {pendingOperators.map((op) => {
                  const initials = (op.farmName || op.name)
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <div
                      key={op._id}
                      className="flex flex-col items-start justify-between gap-4 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary/20 text-xs font-bold text-foreground">
                          {initials}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-foreground">
                            {op.farmName || op.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {op.name} · {op.district} District · Applied{" "}
                            {formatDate(op.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 self-end sm:self-center">
                        <span className="rounded-full bg-status-pending/20 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                          Pending
                        </span>
                        <Button
                          size="sm"
                          disabled={verifyingId === op._id}
                          onClick={() => handleQuickVerify(op)}
                        >
                          {verifyingId === op._id ? "Verifying..." : "Verify"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
