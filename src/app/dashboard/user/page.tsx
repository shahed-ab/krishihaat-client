"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Banknote, Scale, ShoppingBag, Truck } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/DataTable";
import { EmptyState } from "@/components/EmptyState";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { formatCurrency, formatDate } from "@/lib/format";
import { orderService } from "@/services";
import type { UserOverview } from "@/services/orderService";
import type { Order } from "@/types";

export default function UserOverviewPage() {
  const { user } = useSession();
  const [overview, setOverview] = useState<UserOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setIsLoading(true);
    orderService
      .getUserOverview(user.email)
      .then((data) => {
        if (active) setOverview(data);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (!user) return null;

  const firstName = user.name.split(" ")[0] || user.name;

  const columns: DataTableColumn<Order>[] = [
    {
      key: "tranId",
      header: "Order ID",
      render: (row) => (
        <span className="font-semibold text-foreground">{row.tranId}</span>
      ),
    },
    {
      key: "batchTitle",
      header: "Harvest Batch",
      render: (row) => (
        <Link
          href={`/batches/${row.batchId}`}
          className="font-medium text-foreground transition-colors hover:text-primary"
        >
          {row.batchTitle}
        </Link>
      ),
    },
    {
      key: "quantityKg",
      header: "Qty",
      render: (row) => `${row.quantityKg} kg`,
    },
    {
      key: "totalAmount",
      header: "Total",
      render: (row) => (
        <span className="font-semibold">
          {formatCurrency(row.totalAmount)}
        </span>
      ),
    },
    {
      key: "harvestDate",
      header: "Harvest Date",
      render: (row) => (
        <span className="text-muted-foreground">
          {formatDate(row.harvestDate)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Order Status",
      render: (row) => <StatusBadge status={row.status} kind="order" />,
    },
    {
      key: "paymentStatus",
      header: "Payment",
      render: (row) => (
        <StatusBadge status={row.paymentStatus} kind="payment" />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold text-foreground">
          Hello, {firstName}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Here is an overview of your seasonal harvest pre-orders and
          deliveries.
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
          <div className="h-64 animate-pulse rounded-card border border-border bg-card" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Orders"
              value={overview.totalOrders}
              icon={ShoppingBag}
            />
            <StatCard
              label="Active Orders"
              value={overview.activeOrders}
              icon={Truck}
            />
            <StatCard
              label="Total Kg Purchased"
              value={`${overview.totalKgPurchased.toLocaleString()} kg`}
              icon={Scale}
            />
            <StatCard
              label="Total Spent"
              value={formatCurrency(overview.totalSpent)}
              icon={Banknote}
            />
          </div>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-foreground">
                Recent Orders
              </h2>
              <Link
                href="/dashboard/user/orders"
                className="text-sm font-semibold text-primary hover:underline"
              >
                View all
              </Link>
            </div>

            <DataTable
              columns={columns}
              data={overview.recentOrders}
              keyExtractor={(row) => row._id}
              emptyState={
                <EmptyState
                  title="No pre-orders yet"
                  description="Browse open harvest batches to reserve fresh seasonal produce directly from farmer groups."
                  actionLabel="Browse Harvest Batches"
                  actionHref="/batches"
                />
              }
            />
          </section>

          <section className="flex flex-col items-start justify-between gap-4 rounded-card bg-primary px-6 py-7 text-primary-foreground shadow-sm sm:flex-row sm:items-center sm:px-8">
            <div>
              <h3 className="font-heading text-xl font-bold text-white">
                Find your next harvest
              </h3>
              <p className="mt-1 text-sm text-white/85">
                Fresh Himsagar mangoes, Dinajpur rice, and Sundarbans honey are
                open for pre-order now.
              </p>
            </div>
            <Link href="/batches" className="shrink-0">
              <Button
                variant="secondary"
                className="px-6 font-semibold"
              >
                Browse
              </Button>
            </Link>
          </section>
        </>
      )}
    </div>
  );
}
