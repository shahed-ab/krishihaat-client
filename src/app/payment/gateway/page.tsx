"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { formatCurrency, formatDate } from "@/lib/format";
import { orderService, paymentService } from "@/services";
import type { Order, PaymentRecordStatus } from "@/types";

const PAYMENT_METHODS = ["bKash", "Nagad", "VISA", "Mastercard", "Rocket"];

function PaymentGatewayContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") ?? "";
  const tranId = searchParams.get("tranId") ?? "";
  const { user } = useSession();

  const [order, setOrder] = useState<Order | null>(null);
  const [cardType, setCardType] = useState("bKash");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [processingOutcome, setProcessingOutcome] =
    useState<PaymentRecordStatus | null>(null);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMsg(null);

    async function loadOrder() {
      try {
        if (!orderId && !tranId) {
          throw new Error("Missing order reference for payment.");
        }
        const loaded = orderId
          ? await orderService.getOrderById(orderId)
          : await orderService.getOrderByTranId(tranId);
        if (active) setOrder(loaded);
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : "Unable to load order."
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadOrder();
    return () => {
      active = false;
    };
  }, [orderId, tranId]);

  async function handleOutcome(outcome: PaymentRecordStatus) {
    if (!order) return;
    setProcessingOutcome(outcome);
    try {
      const result = await paymentService.processPayment({
        orderId: order._id,
        outcome,
        cardType,
        buyerEmail: user?.email,
      });

      const encodedTran = encodeURIComponent(result.order.tranId);

      if (outcome === "VALID") {
        if (result.soldOutRefund) {
          toast.warning(
            "Batch sold out before payment completed. Refund is pending."
          );
          router.push(`/payment/success?tranId=${encodedTran}&soldOut=true`);
        } else {
          toast.success("Payment successful! Pre-order confirmed.");
          router.push(`/payment/success?tranId=${encodedTran}`);
        }
        return;
      }

      if (outcome === "FAILED") {
        toast.error("Payment failed. Your order was not confirmed.");
        router.push(`/payment/fail?tranId=${encodedTran}`);
        return;
      }

      toast.info("Payment cancelled.");
      router.push(`/payment/cancel?tranId=${encodedTran}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Payment processing failed."
      );
      setProcessingOutcome(null);
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="h-96 animate-pulse rounded-card border border-border bg-card" />
      </div>
    );
  }

  if (errorMsg || !order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-card border border-border bg-card p-8 shadow-sm">
          <XCircle className="mx-auto size-12 text-destructive" />
          <h1 className="mt-4 font-heading text-2xl font-bold text-foreground">
            Payment Session Unavailable
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {errorMsg || "Could not locate your pending order."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/batches">
              <Button>Browse Harvest Batches</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const alreadyProcessed =
    order.status !== "pending" || order.paymentStatus !== "unpaid";

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="rounded-card border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Lock className="size-5" />
            </span>
            <div>
              <h1 className="font-heading text-2xl font-bold text-foreground">
                SSLCommerz Mock Gateway
              </h1>
              <p className="text-xs text-muted-foreground">
                Simulated checkout for KrishiHaat pre-orders
              </p>
            </div>
          </div>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            {order.tranId}
          </span>
        </div>

        {/* Order summary */}
        <div className="mt-5 rounded-button border border-border bg-background p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-foreground">
                {order.batchTitle}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {order.cropName} · {order.farmName} · Harvest{" "}
                {formatDate(order.harvestDate)}
              </p>
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              {order.deliveryDistrict}
            </span>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-border pt-3 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>
                {order.quantityKg} kg × {formatCurrency(order.pricePerKg)}
              </span>
              <span>{formatCurrency(order.quantityKg * order.pricePerKg)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Delivery charge</span>
              <span>{formatCurrency(order.deliveryCharge)}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-2 font-heading text-lg font-bold text-foreground">
              <span>Total Payable</span>
              <span className="text-primary">
                {formatCurrency(order.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        {alreadyProcessed ? (
          <div className="mt-6 rounded-button border border-border bg-muted/50 p-4 text-center">
            <p className="text-sm font-medium text-foreground">
              This order has already been marked as{" "}
              <span className="font-semibold uppercase">{order.status}</span>.
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <Link href="/dashboard/user/orders">
                <Button>View My Orders</Button>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Payment method */}
            <div className="mt-6">
              <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <CreditCard className="size-4 text-primary" />
                Select Mock Payment Method
              </label>
              <div className="flex flex-wrap gap-2">
                {PAYMENT_METHODS.map((method) => {
                  const active = cardType === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setCardType(method)}
                      className={`rounded-button border px-3.5 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-foreground hover:bg-muted"
                      }`}
                    >
                      {method}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mock Actions */}
            <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Button
                size="lg"
                disabled={processingOutcome !== null}
                onClick={() => handleOutcome("VALID")}
                className="h-11 gap-2 font-semibold"
              >
                <CheckCircle2 className="size-4" />
                {processingOutcome === "VALID" ? "Processing..." : "Pay"}
              </Button>
              <Button
                size="lg"
                variant="destructive"
                disabled={processingOutcome !== null}
                onClick={() => handleOutcome("FAILED")}
                className="h-11 gap-2 font-semibold"
              >
                <XCircle className="size-4" />
                {processingOutcome === "FAILED" ? "Processing..." : "Fail"}
              </Button>
              <Button
                size="lg"
                variant="outline"
                disabled={processingOutcome !== null}
                onClick={() => handleOutcome("CANCELLED")}
                className="h-11 font-semibold"
              >
                {processingOutcome === "CANCELLED" ? "Processing..." : "Cancel"}
              </Button>
            </div>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 text-primary" />
              Mock gateway: no real money is charged.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default function PaymentGatewayPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
          <div className="h-96 animate-pulse rounded-card border border-border bg-card" />
        </div>
      }
    >
      <PaymentGatewayContent />
    </Suspense>
  );
}
