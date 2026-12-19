"use client";

import { useEffect, useState } from "react";
import { CreditCard, ReceiptText, Wallet } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/DataTable";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency, formatDate } from "@/lib/format";
import { adminService } from "@/services";
import type { Payment, PaymentRecordStatus } from "@/types";

const STATUS_FILTERS: {
  value: PaymentRecordStatus | "all";
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "VALID", label: "Valid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export default function AdminTransactionsPage() {
  const [statusFilter, setStatusFilter] = useState<
    PaymentRecordStatus | "all"
  >("all");
  const [transactions, setTransactions] = useState<Payment[]>([]);
  const [totalValidRevenue, setTotalValidRevenue] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    adminService
      .getTransactions(statusFilter)
      .then((res) => {
        if (!active) return;
        setTransactions(res.transactions);
        setTotalValidRevenue(res.totalValidRevenue);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter]);

  const columns: DataTableColumn<Payment>[] = [
    {
      key: "tranId",
      header: "Transaction ID",
      render: (row) => (
        <div>
          <span className="font-mono text-xs font-semibold text-foreground">
            {row.tranId}
          </span>
          {row.valId && (
            <p className="font-mono text-[11px] text-muted-foreground">
              {row.valId}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "buyerEmail",
      header: "Buyer",
      render: (row) => (
        <span className="font-medium text-foreground">{row.buyerEmail}</span>
      ),
    },
    {
      key: "operatorEmail",
      header: "Operator",
      render: (row) => (
        <span className="text-muted-foreground">{row.operatorEmail}</span>
      ),
    },
    {
      key: "cropName",
      header: "Crop",
      render: (row) => row.cropName,
    },
    {
      key: "amount",
      header: "Amount",
      render: (row) => (
        <span className="font-semibold">{formatCurrency(row.amount)}</span>
      ),
    },
    {
      key: "cardType",
      header: "Method",
      render: (row) => (
        <span className="inline-flex items-center gap-1.5 text-sm">
          <CreditCard className="size-3.5 text-primary" />
          {row.cardType}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} kind="transaction" />,
    },
    {
      key: "createdAt",
      header: "Date",
      render: (row) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground">
            Transactions
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Audit all marketplace Stripe Checkout settlements, valid payments,
            and failed or cancelled attempts.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-card border border-primary/25 bg-primary/8 px-4 py-3 shadow-sm">
          <span className="flex size-10 items-center justify-center rounded-button bg-primary text-primary-foreground">
            <Wallet className="size-5" />
          </span>
          <div>
            <p className="text-[11px] font-medium text-primary">
              Total Valid Revenue
            </p>
            <p className="font-heading text-xl font-bold text-primary">
              {formatCurrency(totalValidRevenue)}
            </p>
          </div>
        </div>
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
          data={transactions}
          keyExtractor={(row) => row._id}
          mobileCardRender={(row) => (
            <div className="space-y-2.5 rounded-card border border-border bg-card p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-semibold text-foreground">
                    {row.tranId}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {row.cropName} · {row.buyerEmail}
                  </p>
                </div>
                <StatusBadge status={row.status} kind="transaction" />
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs">
                <span>
                  <strong className="text-foreground">
                    {formatCurrency(row.amount)}
                  </strong>{" "}
                  via {row.cardType}
                </span>
                <span className="text-muted-foreground">
                  {formatDate(row.createdAt)}
                </span>
              </div>
            </div>
          )}
          emptyState={
            <EmptyState
              icon={ReceiptText}
              title="No matching transactions"
              description={`No payment records found with status "${statusFilter}".`}
              actionLabel="Show All Transactions"
              onAction={() => setStatusFilter("all")}
            />
          }
        />
      )}
    </div>
  );
}
