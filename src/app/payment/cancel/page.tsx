"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Info } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { paymentService } from "@/services";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId") ?? "";
  const queryBatchId = searchParams.get("batchId");
  const { user } = useSession();
  const [batchId, setBatchId] = useState<string | null>(queryBatchId);

  useEffect(() => {
    if (!tranId || queryBatchId) return;
    let active = true;
    paymentService
      .getPaymentByTranId(tranId, user?.email)
      .then((res) => {
        if (active) setBatchId(res.order.batchId);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [tranId, queryBatchId, user?.email]);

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
