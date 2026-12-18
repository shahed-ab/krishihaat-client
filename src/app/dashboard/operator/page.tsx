"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Banknote,
  Hourglass,
  Lock,
  Package,
  Plus,
  Scale,
  ShoppingBasket,
  Store,
} from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/DataTable";
import { EmptyState } from "@/components/EmptyState";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { formatCurrency, formatDate } from "@/lib/format";
import { operatorService } from "@/services";
import type { OperatorOverview } from "@/services/operatorService";
import type { Batch } from "@/types";

export default function OperatorOverviewPage() {
  const { user } = useSession();
  const [overview, setOverview] = useState<OperatorOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setIsLoading(true);
    operatorService
      .getOperatorOverview(user.email)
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

  const isVerified = overview?.isVerified ?? user.isVerified;

  const batchColumns: DataTableColumn<Batch>[] = [
    {
      key: "title",
      header: "Batch",
      render: (row) => (
        <div>
          <Link
            href={`/dashboard/operator/my-batches/${row._id}`}
            className="font-semibold text-foreground transition-colors hover:text-primary"
          >
            {row.title}
          </Link>
          <p className="text-xs text-muted-foreground">
            {row.cropName} · {row.district}
          </p>
        </div>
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
      key: "availableKg",
      header: "Available",
      render: (row) => (
        <span>
          {row.availableKg.toLocaleString()} / {row.totalKg.toLocaleString()} kg
        </span>
      ),
    },
    {
      key: "pricePerKg",
      header: "Price/Kg",
      render: (row) => (
        <span className="font-semibold">{formatCurrency(row.pricePerKg)}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} kind="batch" />,
    },
  ];

  return (
    <div className="space-y-6">
      {!isVerified && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-card border border-status-pending/40 bg-status-pending/15 px-4 py-3.5 text-sm font-medium text-amber-900"
        >
          <Hourglass className="size-4 shrink-0 text-amber-800" />
          <span>
            Your account is waiting for admin verification. You can create
            batches after you are verified.
          </span>
        </div>
      )}

      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground">
            Operator Overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {user.farmName || user.name} · {user.district} District — monitor
            your harvest batches and incoming pre-orders.
          </p>
        </div>

        {isVerified ? (
          <Link href="/dashboard/operator/add-batch">
            <Button className="gap-1.5 font-semibold">
              <Plus className="size-4" />
              Add New Batch
            </Button>
          </Link>
        ) : (
          <Button
            disabled
            variant="outline"
            className="cursor-not-allowed gap-1.5 border-border text-muted-foreground"
          >
            <Lock className="size-4" />
            Add New Batch
          </Button>
        )}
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
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="h-72 animate-pulse rounded-card border border-border bg-card xl:col-span-7" />
            <div className="h-72 animate-pulse rounded-card border border-border bg-card xl:col-span-5" />
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Batches"
              value={overview.totalBatches}
              icon={Package}
            />
            <StatCard
              label="Open Batches"
              value={overview.openBatches}
              icon={Store}
            />
            <StatCard
              label="Total Kg Sold"
              value={`${overview.totalKgSold.toLocaleString()} kg`}
              icon={Scale}
            />
            <StatCard
              label="Total Revenue (৳)"
              value={formatCurrency(overview.totalRevenue)}
              icon={Banknote}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <section className="space-y-3 xl:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-xl font-bold text-foreground">
                  Recent Batches
                </h2>
                {overview.recentBatches.length > 0 && (
                  <Link
                    href="/dashboard/operator/my-batches"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    View All Batches
                  </Link>
                )}
              </div>

              <DataTable
                columns={batchColumns}
                data={overview.recentBatches}
                keyExtractor={(row) => row._id}
                emptyState={
                  <EmptyState
                    icon={Package}
                    title="No batches created yet"
                    description={
                      isVerified
                        ? "Publish your first seasonal harvest batch so buyers can pre-order directly."
                        : "Once our admin team verifies your farmer group registration, you can publish seasonal harvest batches here."
                    }
                    actionLabel={isVerified ? "Add Batch" : undefined}
                    actionHref={
                      isVerified ? "/dashboard/operator/add-batch" : undefined
                    }
                  />
                }
              />
            </section>

            <section className="space-y-3 xl:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-xl font-bold text-foreground">
                  Latest Orders
                </h2>
                {overview.latestOrders.length > 0 && (
                  <Link
                    href="/dashboard/operator/my-batches"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Manage Orders
                  </Link>
                )}
              </div>

              {overview.latestOrders.length === 0 ? (
                <EmptyState
                  icon={ShoppingBasket}
                  title="No incoming orders yet"
                  description="Buyer pre-orders for your harvest batches will appear here in real time."
                />
              ) : (
                <div className="divide-y divide-border rounded-card border border-border bg-card shadow-sm">
                  {overview.latestOrders.map((order) => (
                    <div
                      key={order._id}
                      className="flex items-start justify-between gap-3 p-4"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {order.buyerName}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {order.batchTitle} · {order.quantityKg} kg
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {formatDate(order.harvestDate)}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <span className="text-sm font-semibold text-foreground">
                          {formatCurrency(order.totalAmount)}
                        </span>
                        <StatusBadge status={order.status} kind="order" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
