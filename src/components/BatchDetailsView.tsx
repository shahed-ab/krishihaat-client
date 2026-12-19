"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import {
  BadgeCheck,
  Info,
  MapPin,
  ShoppingBag,
  Sparkles,
  Tractor,
} from "lucide-react";
import { toast } from "sonner";
import { PreOrderModal } from "@/components/PreOrderModal";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { formatCurrency, formatDate } from "@/lib/format";
import { aiService, batchService } from "@/services";
import type { BatchTipsResult } from "@/services/aiService";
import type { Batch } from "@/types";

interface BatchDetailsViewProps {
  batchId: string;
}

export function BatchDetailsView({ batchId }: BatchDetailsViewProps) {
  const router = useRouter();
  const { user, isLoading: isSessionLoading } = useSession();

  const [batch, setBatch] = useState<Batch | null>(null);
  const [tips, setTips] = useState<BatchTipsResult | null>(null);
  const [isTipsLoading, setIsTipsLoading] = useState(false);
  const [tipsError, setTipsError] = useState<string | null>(null);
  const [tipsReloadKey, setTipsReloadKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setIsNotFound(false);

    batchService
      .getBatchById(batchId)
      .then((data) => {
        if (!active) return;
        setBatch(data);
      })
      .catch(() => {
        if (active) setIsNotFound(true);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [batchId]);

  useEffect(() => {
    if (!batch || !user || user.role !== "user") {
      setTips(null);
      setTipsError(null);
      setIsTipsLoading(false);
      return;
    }
    let active = true;
    setIsTipsLoading(true);
    setTipsError(null);
    aiService
      .getBatchTipsAndRecipe(batch._id)
      .then((aiData) => {
        if (active) setTips(aiData);
      })
      .catch((err) => {
        if (!active) return;
        setTips(null);
        setTipsError(
          err instanceof Error
            ? err.message
            : "AI is busy right now. Please try again."
        );
      })
      .finally(() => {
        if (active) setIsTipsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [batch, user, tipsReloadKey]);

  if (isNotFound) {
    notFound();
  }

  if (isLoading || !batch) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-5 w-64 animate-pulse rounded-button bg-muted" />
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="h-[340px] animate-pulse rounded-card bg-muted sm:h-[420px]" />
            <div className="h-56 animate-pulse rounded-card bg-card" />
          </div>
          <div className="space-y-5 lg:col-span-5">
            <div className="h-72 animate-pulse rounded-card bg-card" />
            <div className="h-24 animate-pulse rounded-card bg-card" />
          </div>
        </div>
      </div>
    );
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  const isDatePassed = batch.harvestDate <= todayStr;
  const isSoldOut = batch.availableKg <= 0;
  const isOpen = batch.status === "open";
  const canAcceptOrders = isOpen && !isSoldOut && !isDatePassed;

  const percentLeft =
    batch.totalKg > 0
      ? Math.round((batch.availableKg / batch.totalKg) * 1000) / 10
      : 0;

  let statusPillLabel = "Open for Pre-Order";
  let statusPillClass = "bg-primary/10 text-primary";
  if (!isOpen) {
    statusPillLabel =
      batch.status.charAt(0).toUpperCase() + batch.status.slice(1);
    statusPillClass =
      batch.status === "cancelled"
        ? "bg-status-cancelled/15 text-status-cancelled"
        : "bg-status-dispatched/15 text-status-dispatched";
  } else if (isSoldOut) {
    statusPillLabel = "Sold Out";
    statusPillClass = "bg-status-failed/15 text-status-failed";
  } else if (isDatePassed) {
    statusPillLabel = "Harvest Date Passed";
    statusPillClass = "bg-status-pending/15 text-foreground";
  }

  function handlePreOrderClick() {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/batches/${batch!._id}`)}`);
      return;
    }
    if (user.role !== "user") {
      toast.error("Only buyers can place orders.");
      return;
    }
    setModalOpen(true);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:text-sm"
      >
        <Link href="/" className="transition-colors hover:text-primary">
          Home
        </Link>
        <span>/</span>
        <Link href="/batches" className="transition-colors hover:text-primary">
          Harvest Batches
        </Link>
        <span>/</span>
        <span className="font-medium text-foreground">{batch.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left column */}
        <div className="space-y-6 lg:col-span-7">
          <div className="relative h-[300px] w-full overflow-hidden rounded-card border border-border bg-card shadow-sm sm:h-[420px]">
            <Image
              src={batch.image}
              alt={batch.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover"
            />
          </div>

          <section className="rounded-card border border-border bg-card p-6 shadow-sm">
            <h2 className="font-heading text-xl font-bold text-foreground">
              About This Harvest Batch
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {batch.description}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-5 sm:grid-cols-3">
              <div>
                <p className="text-xs text-muted-foreground">Crop</p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {batch.cropName}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Category</p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {batch.category}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">District</p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {batch.district}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Harvest Date</p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {formatDate(batch.harvestDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Minimum Order</p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {batch.minOrderKg} kg
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Delivery Charge</p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {formatCurrency(batch.deliveryCharge)} flat
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-card border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-full bg-secondary/20 text-primary">
                  <Sparkles className="size-4" />
                </span>
                <h2 className="font-heading text-xl font-bold text-foreground">
                  Storage tips and recipe
                </h2>
              </div>
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                AI Assistant
              </span>
            </div>

            <div className="mt-4 rounded-button border border-border bg-background p-4">
              {tips ? (
                <div className="space-y-3 text-sm">
                  <ul className="space-y-1.5 text-foreground">
                    {tips.storageTips.map((tip, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {tip}
                      </li>
                    ))}
                  </ul>
                  <div className="border-t border-border pt-3">
                    <p className="text-xs font-semibold text-primary">
                      Seasonal recipe idea: {tips.recipeTitle}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {tips.recipeSteps.join(" ")}
                    </p>
                  </div>
                </div>
              ) : user?.role !== "user" ? (
                <p className="text-xs text-muted-foreground">
                  Sign in as a buyer to view AI storage tips and a seasonal recipe for this batch.
                </p>
              ) : isTipsLoading ? (
                <div className="space-y-2">
                  <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
                  <div className="h-4 w-3/5 animate-pulse rounded bg-muted" />
                </div>
              ) : tipsError ? (
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-destructive">
                  <span>{tipsError}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => setTipsReloadKey((k) => k + 1)}
                  >
                    Retry
                  </Button>
                </div>
              ) : null}
            </div>
          </section>
        </div>

        {/* Right column */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-card border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${statusPillClass}`}
              >
                {statusPillLabel}
              </span>
              <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <MapPin className="size-3.5" />
                {batch.district}
              </span>
            </div>

            <h1 className="mt-3 font-heading text-2xl font-bold leading-tight text-foreground sm:text-3xl">
              {batch.title}
            </h1>

            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="font-heading text-3xl font-bold text-primary">
                {formatCurrency(batch.pricePerKg)}
              </span>
              <span className="text-sm text-muted-foreground">per kg</span>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-foreground">
                  {batch.availableKg.toLocaleString()} kg available of{" "}
                  {batch.totalKg.toLocaleString()} kg
                </span>
                <span className="font-semibold text-primary">
                  {percentLeft}% left
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${Math.min(100, Math.max(0, percentLeft))}%` }}
                />
              </div>
            </div>

            <div className="mt-6">
              {!isOpen ? (
                <Button disabled size="lg" className="h-11 w-full">
                  Batch {batch.status.charAt(0).toUpperCase() + batch.status.slice(1)}
                </Button>
              ) : isSoldOut ? (
                <Button disabled size="lg" className="h-11 w-full">
                  Sold Out
                </Button>
              ) : isDatePassed ? (
                <Button disabled size="lg" className="h-11 w-full">
                  Harvest date passed
                </Button>
              ) : isSessionLoading ? (
                <div className="h-11 w-full animate-pulse rounded-button bg-muted" />
              ) : !user ? (
                <Button
                  size="lg"
                  onClick={handlePreOrderClick}
                  className="h-11 w-full gap-2 text-sm font-semibold"
                >
                  <ShoppingBag className="size-4" />
                  Login to Pre-order
                </Button>
              ) : user.role !== "user" ? (
                <div className="space-y-2">
                  <Button disabled size="lg" className="h-11 w-full">
                    Only buyers can place orders
                  </Button>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Info className="size-3.5 shrink-0" />
                    Switch to a buyer account to pre-order harvests.
                  </p>
                </div>
              ) : (
                <Button
                  size="lg"
                  onClick={handlePreOrderClick}
                  disabled={!canAcceptOrders}
                  className="h-11 w-full gap-2 text-sm font-semibold"
                >
                  <ShoppingBag className="size-4" />
                  Pre-order Now
                </Button>
              )}
            </div>
          </div>

          {/* Operator box */}
          <div className="flex items-center justify-between gap-4 rounded-card border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Tractor className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {batch.farmName}
                </p>
                <p className="text-xs text-muted-foreground">
                  Operator: {batch.operatorName}
                </p>
                <p className="text-xs text-muted-foreground">{batch.district}</p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
              <BadgeCheck className="size-3.5" />
              Verified
            </span>
          </div>
        </div>
      </div>

      {user && user.role === "user" && (
        <PreOrderModal
          batch={batch}
          user={user}
          open={modalOpen}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
