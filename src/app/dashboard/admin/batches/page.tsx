"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Package } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/DataTable";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDate } from "@/lib/format";
import { adminService } from "@/services";
import type { Batch, BatchStatus } from "@/types";

const STATUS_FILTERS: { value: BatchStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export default function AdminAllBatchesPage() {
  const [statusFilter, setStatusFilter] = useState<BatchStatus | "all">("all");
  const [batches, setBatches] = useState<Batch[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    adminService
      .getAllBatches(statusFilter)
      .then((list) => {
        if (active) setBatches(list);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter]);

  const columns: DataTableColumn<Batch>[] = [
    {
      key: "image",
      header: "Image",
      render: (row) => (
        <div className="relative size-12 overflow-hidden rounded-button border border-border bg-muted">
          <Image
            src={row.image}
            alt={row.title}
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>
      ),
    },
    {
      key: "title",
      header: "Title",
      render: (row) => (
        <Link
          href={`/batches/${row._id}`}
          className="font-semibold text-foreground transition-colors hover:text-primary"
        >
          {row.title}
        </Link>
      ),
    },
    {
      key: "operator",
      header: "Operator & Farm",
      render: (row) => (
        <div>
          <p className="font-medium text-foreground">{row.operatorName}</p>
          <p className="text-xs text-muted-foreground">{row.farmName}</p>
        </div>
      ),
    },
    {
      key: "cropName",
      header: "Crop",
      render: (row) => (
        <span className="text-muted-foreground">{row.cropName}</span>
      ),
    },
    {
      key: "harvestDate",
      header: "Harvest Date",
      render: (row) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {formatDate(row.harvestDate)}
        </span>
      ),
    },
    {
      key: "sold",
      header: "Sold / Total Kg",
      render: (row) => {
        const soldKg = row.totalKg - row.availableKg;
        const pct =
          row.totalKg > 0 ? Math.round((soldKg / row.totalKg) * 100) : 0;
        return (
          <div className="min-w-28">
            <p className="text-xs font-medium text-foreground">
              {soldKg.toLocaleString()} / {row.totalKg.toLocaleString()} kg
            </p>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
              />
            </div>
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} kind="batch" />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold text-foreground">
          All Batches
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Read-only platform overview of all seasonal harvest batches across
          verified farmer groups.
        </p>
      </div>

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
        <div className="h-80 animate-pulse rounded-card border border-border bg-card" />
      ) : (
        <DataTable
          columns={columns}
          data={batches}
          keyExtractor={(row) => row._id}
          mobileCardRender={(row) => {
            const soldKg = row.totalKg - row.availableKg;
            return (
              <div className="space-y-3 rounded-card border border-border bg-card p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-button border border-border bg-muted">
                      <Image
                        src={row.image}
                        alt={row.title}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <Link
                        href={`/batches/${row._id}`}
                        className="text-sm font-semibold text-foreground hover:text-primary"
                      >
                        {row.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {row.farmName} · {row.cropName}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={row.status} kind="batch" />
                </div>
                <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs text-muted-foreground">
                  <span>Harvest: {formatDate(row.harvestDate)}</span>
                  <span>
                    <strong className="text-foreground">{soldKg}</strong> /{" "}
                    {row.totalKg} kg
                  </span>
                </div>
              </div>
            );
          }}
          emptyState={
            <EmptyState
              icon={Package}
              title="No matching batches"
              description={`No harvest batches found with status "${statusFilter}".`}
              actionLabel="Show All Batches"
              onAction={() => setStatusFilter("all")}
            />
          }
        />
      )}
    </div>
  );
}
