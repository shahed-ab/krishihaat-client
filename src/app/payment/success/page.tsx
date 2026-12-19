"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, Download } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { formatCurrency, formatDate } from "@/lib/format";
import { downloadOrderInvoice } from "@/lib/invoice";
import { paymentService } from "@/services";
import type { Order, Payment } from "@/types";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId") ?? "";
  const soldOutParam =
    searchParams.get("refund") === "1" ||
    searchParams.get("soldOut") === "true";
  const { user } = useSession();

  const [order, setOrder] = useState<Order | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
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
        setPayment(res.payment);
      })
      .catch(() => {
        // Fallback cleanly if tranId isn't found in memory
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tranId, user?.email]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
        <div className="h-[460px] animate-pulse rounded-card border border-border bg-card" />
      </div>
    );
  }

  const isSoldOutRefund =
    soldOutParam || order?.paymentStatus === "refund_pending";
  const firstName = user?.name.split(" ")[0] || "Customer";

  if (isSoldOutRefund) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <div className="rounded-card border border-border bg-card p-6 text-center shadow-sm sm:p-8">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-status-refund-pending/15 text-status-refund-pending">
            <AlertTriangle className="size-7" />
          </div>

          <div className="mt-4">
            <StatusBadge status="refund_pending" kind="payment" />
          </div>

          <h1 className="mt-3 font-heading text-3xl font-bold text-foreground">
            Sorry, this batch just sold out
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Your payment was received and a refund is pending. Full funds will
            return to your {payment?.cardType || "payment"} account within 3–5
            business days.
          </p>

          <div className="mt-6 divide-y divide-border rounded-button border border-border bg-background px-4 text-left text-sm">
            <div className="flex items-center justify-between gap-4 py-3">
              <span className="text-muted-foreground">Batch title</span>
              <span className="font-semibold text-foreground">
                {order?.batchTitle || "Harvest Batch"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <span className="text-muted-foreground">Transaction ID</span>
              <span className="font-mono text-xs font-semibold text-foreground">
                {order?.tranId || tranId || "—"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <span className="text-muted-foreground">Amount paid</span>
              <span className="font-heading font-bold text-foreground">
                {order ? formatCurrency(order.totalAmount) : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <span className="text-muted-foreground">Payment status</span>
              <StatusBadge status="refund_pending" kind="payment" />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Link href="/dashboard/user/orders">
              <Button className="h-10 w-full font-semibold">
                View My Orders
              </Button>
            </Link>
            <Link href="/batches">
              <Button variant="outline" className="h-10 w-full font-semibold">
                Browse More Harvests
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <div className="rounded-card border border-border bg-card p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-status-paid/15 text-status-paid">
          <CheckCircle2 className="size-7" />
        </div>

        <h1 className="mt-4 font-heading text-3xl font-bold text-foreground">
          Pre-order Confirmed!
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Thank you, {firstName}. Your harvest allocation is reserved and your
          payment has been received.
        </p>

        <div className="mt-6 divide-y divide-border rounded-button border border-border bg-background px-4 text-left text-sm">
          <div className="flex items-center justify-between gap-4 py-3">
            <span className="text-muted-foreground">Batch title</span>
            <span className="font-semibold text-foreground">
              {order?.batchTitle || "Seasonal Harvest Batch"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <span className="text-muted-foreground">Crop</span>
            <span className="font-medium text-foreground">
              {order?.cropName || "—"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <span className="text-muted-foreground">Kg ordered</span>
            <span className="font-medium text-foreground">
              {order ? `${order.quantityKg} kg` : "—"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <span className="text-muted-foreground">Total amount</span>
            <span className="font-heading font-bold text-primary">
              {order ? formatCurrency(order.totalAmount) : "—"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <span className="text-muted-foreground">Transaction ID</span>
            <span className="font-mono text-xs font-semibold text-foreground">
              {order?.tranId || tranId || "—"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <span className="text-muted-foreground">Payment method</span>
            <span className="inline-flex items-center gap-2 font-medium text-foreground">
              {payment?.cardType || "Stripe"}
              <StatusBadge status="paid" kind="payment" />
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <span className="text-muted-foreground">Harvest date</span>
            <span className="font-medium text-foreground">
              {order ? formatDate(order.harvestDate) : "—"}
            </span>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {order && order.paymentStatus === "paid" && (
            <Button
              type="button"
              variant="outline"
              onClick={() => downloadOrderInvoice(order, payment)}
              className="h-10 w-full gap-2 border-primary/40 font-semibold text-primary hover:bg-primary/5"
            >
              <Download className="size-4" />
              Download Invoice (PDF)
            </Button>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Link href="/dashboard/user/orders">
              <Button className="h-10 w-full font-semibold">
                View My Orders
              </Button>
            </Link>
            <Link href="/batches">
              <Button variant="outline" className="h-10 w-full font-semibold">
                Browse More Harvests
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
          <div className="h-[460px] animate-pulse rounded-card border border-border bg-card" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
