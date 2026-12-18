"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Banknote,
  ClipboardCheck,
  Scale,
  ShoppingBag,
  ShoppingBasket,
} from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/DataTable";
import { EmptyState } from "@/components/EmptyState";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { useSession } from "@/hooks/useSession";
import { formatCurrency, formatDate } from "@/lib/format";
import { operatorService } from "@/services";
import type { BatchOrdersResult } from "@/services/operatorService";
import type { Order } from "@/types";

export default function BatchOrdersPage() {
  const params = useParams<{ id: string }>();
  const batchId = params?.id ?? "";
  const { user } = useSession();

  const [data, setData] = useState<BatchOrdersResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user || !batchId) return;
    let active = true;
    setIsLoading(true);
    setErrorMsg(null);

    operatorService
      .getBatchOrders(user.email, batchId)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : "Could not load batch orders."
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, batchId]);

  if (!user) return null;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-12 w-72 animate-pulse rounded-button bg-muted" />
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

  if (errorMsg || !data) {
    return (
      <EmptyState
        icon={ShoppingBasket}
        title="Batch orders unavailable"
        description={errorMsg || "This harvest batch could not be found."}
        actionLabel="Back to My Batches"
        actionHref="/dashboard/operator/my-batches"
      />
    );
  }

  const { batch, orders, summary } = data;

  const columns: DataTableColumn<Order>[] = [
    {
      key: "buyerName",
      header: "Buyer Name",
      render: (row) => (
        <span className="font-semibold text-foreground">{row.buyerName}</span>
      ),
    },
    {
      key: "buyerPhone",
      header: "Phone",
      render: (row) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {row.buyerPhone}
        </span>
      ),
    },
    {
      key: "deliveryDistrict",
      header: "Delivery District",
      render: (row) => row.deliveryDistrict,
    },
    {
      key: "deliveryAddress",
      header: "Delivery Address",
      render: (row) => (
        <span className="max-w-56 truncate block text-muted-foreground">
          {row.deliveryAddress}
        </span>
      ),
    },
    {
      key: "quantityKg",
      header: "Kg",
      render: (row) => `${row.quantityKg} kg`,
    },
    {
      key: "totalAmount",
      header: "Amount",
      render: (row) => (
        <span className="font-semibold">{formatCurrency(row.totalAmount)}</span>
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
        <Link
          href="/dashboard/operator/my-batches"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="size-3.5" />
          My Batches
        </Link>

        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-3xl font-bold text-foreground">
            {batch.title}
          </h1>
          <StatusBadge status={batch.status} kind="batch" />
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {batch.cropName} · {batch.district} · Harvest Date:{" "}
          {formatDate(batch.harvestDate)}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Orders"
          value={summary.totalOrders}
          icon={ShoppingBag}
        />
        <StatCard
          label="Total Kg Sold"
          value={`${summary.kgSold.toLocaleString()} kg`}
          icon={Scale}
        />
        <StatCard
          label="Kg Left"
          value={`${summary.kgLeft.toLocaleString()} kg`}
          icon={ClipboardCheck}
        />
        <StatCard
          label="Revenue (৳)"
          value={formatCurrency(summary.revenue)}
          icon={Banknote}
        />
      </div>

      <DataTable
        columns={columns}
        data={orders}
        keyExtractor={(row) => row._id}
        mobileCardRender={(row) => (
          <div className="space-y-2.5 rounded-card border border-border bg-card p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {row.buyerName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {row.buyerPhone} · {row.deliveryDistrict}
                </p>
              </div>
              <StatusBadge status={row.status} kind="order" />
            </div>

            <p className="text-xs text-muted-foreground">
              {row.deliveryAddress}
            </p>

            <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs">
              <span>
                <strong>{row.quantityKg} kg</strong> ·{" "}
                <strong>{formatCurrency(row.totalAmount)}</strong>
              </span>
              <StatusBadge status={row.paymentStatus} kind="payment" />
            </div>
          </div>
        )}
        emptyState={
          <EmptyState
            icon={ShoppingBasket}
            title="No orders for this batch yet"
            description="When buyers pre-order from this harvest batch, their delivery details and payment statuses will appear here."
            actionLabel="← My Batches"
            actionHref="/dashboard/operator/my-batches"
          />
        }
      />
    </div>
  );
}
