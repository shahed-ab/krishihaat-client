"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Download, ShoppingBag } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/DataTable";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { formatCurrency, formatDate } from "@/lib/format";
import { downloadOrderInvoice } from "@/lib/invoice";
import { orderService } from "@/services";
import type { Order, OrderStatus } from "@/types";

const STATUS_FILTERS: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
];

export default function MyOrdersPage() {
  const { user } = useSession();
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setIsLoading(true);
    orderService
      .getMyOrders(user.email, statusFilter)
      .then((list) => {
        if (active) setOrders(list);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, statusFilter]);

  if (!user) return null;

  const columns: DataTableColumn<Order>[] = [
    {
      key: "image",
      header: "Harvest",
      render: (row) => (
        <div className="relative size-12 overflow-hidden rounded-button border border-border bg-muted">
          <Image
            src={row.image}
            alt={row.cropName}
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>
      ),
    },
    {
      key: "batchTitle",
      header: "Batch Title",
      render: (row) => (
        <Link
          href={`/batches/${row.batchId}`}
          className="font-semibold text-foreground transition-colors hover:text-primary"
        >
          {row.batchTitle}
        </Link>
      ),
    },
    {
      key: "farmName",
      header: "Farm Name",
      render: (row) => (
        <span className="text-muted-foreground">{row.farmName}</span>
      ),
    },
    {
      key: "quantityKg",
      header: "Kg",
      render: (row) => `${row.quantityKg} kg`,
    },
    {
      key: "totalAmount",
      header: "Total Amount",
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
    {
      key: "invoice",
      header: "Invoice",
      render: (row) =>
        row.paymentStatus === "paid" ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => downloadOrderInvoice(row)}
            className="gap-1.5 text-xs font-semibold"
          >
            <Download className="size-3.5" />
            PDF
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold text-foreground">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track your seasonal harvest pre-orders, delivery schedules, and
          payment statuses.
        </p>
      </div>

      {/* Status filter pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((item) => {
          const active = statusFilter === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => setStatusFilter(item.value)}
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

      {isLoading ? (
        <div className="h-72 animate-pulse rounded-card border border-border bg-card" />
      ) : (
        <DataTable
          columns={columns}
          data={orders}
          keyExtractor={(row) => row._id}
          mobileCardRender={(row) => (
            <div className="space-y-3 rounded-card border border-border bg-card p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-button border border-border bg-muted">
                    <Image
                      src={row.image}
                      alt={row.cropName}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <Link
                      href={`/batches/${row.batchId}`}
                      className="text-sm font-semibold text-foreground hover:text-primary"
                    >
                      {row.batchTitle}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {row.farmName}
                    </p>
                  </div>
                </div>
                <StatusBadge status={row.status} kind="order" />
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-border pt-3 text-xs">
                <div>
                  <span className="text-muted-foreground">Quantity: </span>
                  <span className="font-semibold text-foreground">
                    {row.quantityKg} kg
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-muted-foreground">Total: </span>
                  <span className="font-semibold text-foreground">
                    {formatCurrency(row.totalAmount)}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Harvest: </span>
                  <span className="text-foreground">
                    {formatDate(row.harvestDate)}
                  </span>
                </div>
                <div className="flex items-center justify-end gap-1.5">
                  <StatusBadge status={row.paymentStatus} kind="payment" />
                </div>
              </div>
              {row.paymentStatus === "paid" && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => downloadOrderInvoice(row)}
                  className="h-9 w-full gap-1.5 text-xs font-semibold"
                >
                  <Download className="size-3.5" />
                  Download Invoice (PDF)
                </Button>
              )}
            </div>
          )}
          emptyState={
            <EmptyState
              icon={ShoppingBag}
              title={
                statusFilter === "all"
                  ? "No orders yet"
                  : `No ${statusFilter} orders`
              }
              description={
                statusFilter === "all"
                  ? "You haven't pre-ordered any seasonal harvests yet. Browse open batches from verified farmer groups."
                  : `You don't have any pre-orders with status "${statusFilter}".`
              }
              actionLabel={
                statusFilter === "all"
                  ? "Browse Harvests"
                  : "Show All Orders"
              }
              actionHref={statusFilter === "all" ? "/batches" : undefined}
              onAction={
                statusFilter === "all"
                  ? undefined
                  : () => setStatusFilter("all")
              }
            />
          }
        />
      )}
    </div>
  );
}
