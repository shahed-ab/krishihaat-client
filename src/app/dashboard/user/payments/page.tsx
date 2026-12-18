"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Banknote, CreditCard, ReceiptText } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/DataTable";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { useSession } from "@/hooks/useSession";
import { formatCurrency, formatDate } from "@/lib/format";
import { paymentService } from "@/services";
import type { Payment } from "@/types";

export default function PaymentHistoryPage() {
  const { user } = useSession();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setIsLoading(true);
    paymentService
      .getMyPayments(user.email)
      .then((list) => {
        if (active) setPayments(list);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (!user) return null;

  const totalPaid = payments
    .filter((p) => p.status === "VALID")
    .reduce((sum, p) => sum + p.amount, 0);

  const columns: DataTableColumn<Payment>[] = [
    {
      key: "cropName",
      header: "Crop",
      render: (row) => (
        <div>
          <Link
            href={`/batches/${row.batchId}`}
            className="font-semibold text-foreground transition-colors hover:text-primary"
          >
            {row.cropName}
          </Link>
          <p className="text-xs text-muted-foreground">{row.operatorEmail}</p>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (row) => (
        <span className="font-semibold">{formatCurrency(row.amount)}</span>
      ),
    },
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
      key: "cardType",
      header: "Method",
      render: (row) => (
        <span className="inline-flex items-center gap-1.5 text-sm text-foreground">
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
        <span className="text-muted-foreground">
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
            Payment History
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review your harvest pre-order transactions, payment methods, and
            gateway receipts.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-card border border-border bg-card px-4 py-2.5 shadow-sm">
          <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Banknote className="size-4" />
          </span>
          <div>
            <p className="text-[11px] font-medium text-muted-foreground">
              Total Paid
            </p>
            <p className="font-heading text-lg font-bold text-primary">
              {formatCurrency(totalPaid)}
            </p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="h-72 animate-pulse rounded-card border border-border bg-card" />
      ) : (
        <DataTable
          columns={columns}
          data={payments}
          keyExtractor={(row) => row._id}
          mobileCardRender={(row) => (
            <div className="space-y-2.5 rounded-card border border-border bg-card p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Link
                    href={`/batches/${row.batchId}`}
                    className="text-sm font-semibold text-foreground hover:text-primary"
                  >
                    {row.cropName}
                  </Link>
                  <p className="font-mono text-xs text-muted-foreground">
                    {row.tranId}
                  </p>
                </div>
                <StatusBadge status={row.status} kind="transaction" />
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-border pt-2.5 text-xs">
                <div>
                  <span className="text-muted-foreground">Amount: </span>
                  <span className="font-semibold text-foreground">
                    {formatCurrency(row.amount)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-muted-foreground">Method: </span>
                  <span className="font-medium text-foreground">
                    {row.cardType}
                  </span>
                </div>
                <div className="col-span-2 text-muted-foreground">
                  Date: {formatDate(row.createdAt)}
                </div>
              </div>
            </div>
          )}
          emptyState={
            <EmptyState
              icon={ReceiptText}
              title="No payments yet"
              description="Your transaction history will appear here once you complete a harvest pre-order via bKash, Nagad, or card."
              actionLabel="Browse Harvests"
              actionHref="/batches"
            />
          }
        />
      )}
    </div>
  );
}
