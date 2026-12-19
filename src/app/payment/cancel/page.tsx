"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Info } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { formatCurrency } from "@/lib/format";
import { paymentService } from "@/services";
import type { Order } from "@/types";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId") ?? "";
  const queryBatchId = searchParams.get("batchId");
  const { user } = useSession();
  const [order, setOrder] = useState<Order | null>(null);
  const [batchId, setBatchId] = useState<string | null>(queryBatchId);
  const [isLoading, setIsLoading] = useState(Boolean(tranId));

  useEffect(() => {
    if (!tranId) {
      setIsLoading(false);
      return;
    }
    let active = true;
    setIsLoading(true);
    paymentService
      .getPaymentByTranId(tranId, user?.email)
      .then((res) => {
        if (!active) return;
        setOrder(res.order);
        setBatchId(res.order.batchId || queryBatchId);
      })
      .catch(() => {
        // Keep query fallback if order lookup fails
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tranId, queryBatchId, user?.email]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <div className="h-80 animate-pulse rounded-card border border-border bg-card" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="rounded-card border border-border bg-card p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-status-pending/20 text-amber-800">
          <Info className="size-7" />
        </div>

        <div className="mt-4">
          <StatusBadge status="cancelled" kind="order" />
        </div>

        <h1 className="mt-3 font-heading text-3xl font-bold text-foreground">
          Payment Cancelled
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You cancelled the payment. Nothing was charged.
        </p>

        {order && (
          <div className="mt-5 divide-y divide-border rounded-button border border-border bg-background px-4 text-left text-sm">
            <div className="flex items-center justify-between gap-4 py-2.5">
              <span className="text-muted-foreground">Batch</span>
              <span className="font-semibold text-foreground">
                {order.batchTitle}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <span className="text-muted-foreground">Transaction ID</span>
              <span className="font-mono text-xs font-semibold text-foreground">
                {order.tranId}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <span className="text-muted-foreground">Amount</span>
              <span className="font-semibold text-foreground">
                {formatCurrency(order.totalAmount)}
              </span>
            </div>
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Link href={batchId ? `/batches/${batchId}` : "/batches"}>
            <Button className="h-10 w-full font-semibold">
              Back to the Batch
            </Button>
          </Link>
          <Link href="/batches">
            <Button variant="outline" className="h-10 w-full font-semibold">
              Browse Harvests
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
          <div className="h-72 animate-pulse rounded-card border border-border bg-card" />
        </div>
      }
    >
      <PaymentCancelContent />
    </Suspense>
  );
}
