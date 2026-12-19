"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CalendarCheck,
  MapPin,
  Scale,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { BatchCard } from "@/components/BatchCard";
import { Button } from "@/components/ui/button";
import { batchService, cropService } from "@/services";
import type { Batch, Crop } from "@/types";

const HOW_IT_WORKS_STEPS = [
  {
    step: "1",
    title: "Choose a Harvest",
    description:
      "Browse upcoming seasonal batches by district, crop variety, and verified harvest date.",
    icon: Search,
  },
  {
    step: "2",
    title: "Pre-order in kg",
    description:
      "Reserve the exact weight your household or kitchen needs at transparent per-kg rates.",
    icon: Scale,
  },
  {
    step: "3",
    title: "Pay Securely",
    description:
      "Complete payment in BDT securely via Stripe Checkout with full buyer protection.",
    icon: ShieldCheck,
  },
  {
    step: "4",
    title: "Get It Delivered After Harvest",
    description:
      "Track your batch from picking to dispatch, arriving fresh right after harvest day.",
    icon: Truck,
  },
];

const WHY_BUY_ITEMS = [
  {
    title: "Fair price",
    description:
      "Farmers keep up to 85% of the retail value while you pay less than city market rates.",
    icon: Banknote,
  },
  {
    title: "Traceable source",
    description:
      "Every batch lists the exact district, cooperative name, and scheduled harvest date.",
    icon: MapPin,
  },
  {
    title: "Pay before harvest",
    description:
      "Upfront pre-orders fund careful harvesting and zero-chemical ripening at the orchard.",
    icon: CalendarCheck,
  },
  {
    title: "Verified operators",
    description:
      "Every farmer collective is field-vetted by our agronomy team for grading and weight accuracy.",
    icon: BadgeCheck,
  },
];

export function HomeSections() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        const [featuredBatches, activeCrops] = await Promise.all([
          batchService.getFeaturedBatches(6),
          cropService.getCrops({ activeOnly: true }),
        ]);
        if (!active) return;
        setBatches(featuredBatches);
        setCrops(activeCrops.slice(0, 6));
      } finally {
        if (active) setIsLoading(false);
      }
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 pb-16 sm:px-6 lg:space-y-20 lg:px-8 lg:pb-20">
      {/* Open Harvest Batches */}
      <section>
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            Open Harvest Batches
          </h2>
          <Link
            href="/batches"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary/80"
          >
            View All
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-[390px] animate-pulse rounded-card border border-border bg-card"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch, index) => (
              <BatchCard key={batch._id} batch={batch} index={index} />
            ))}
          </div>
        )}
      </section>

      {/* How KrishiHaat Works */}
      <section>
        <h2 className="mb-6 font-heading text-2xl font-bold text-foreground sm:text-3xl">
          How KrishiHaat Works
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-card border border-border bg-card p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <span className="flex size-6 items-center justify-center rounded-full bg-secondary/20 text-xs font-bold text-foreground">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 font-heading text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Crops in Season */}
      <section>
        <h2 className="mb-6 font-heading text-2xl font-bold text-foreground sm:text-3xl">
          Crops in Season
        </h2>
        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-36 animate-pulse rounded-card border border-border bg-card"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {crops.map((crop) => (
              <Link
                key={crop._id}
                href={`/batches?category=${encodeURIComponent(crop.category)}`}
                className="group flex flex-col items-center rounded-card border border-border bg-card p-4 text-center shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <div className="relative size-20 overflow-hidden rounded-full border border-border bg-muted">
                  <Image
                    src={crop.image}
                    alt={crop.name}
                    fill
                    sizes="80px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <p className="mt-3 line-clamp-1 text-xs font-semibold text-foreground">
                  {crop.name}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Why Buy From Farmers */}
      <section>
        <h2 className="mb-6 font-heading text-2xl font-bold text-foreground sm:text-3xl">
          Why Buy From Farmers
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_BUY_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-card border border-border bg-card p-5 shadow-sm"
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-secondary/20 text-primary">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-4 font-heading text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="rounded-card bg-primary px-6 py-10 text-primary-foreground shadow-sm sm:px-10 sm:py-12">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="max-w-xl font-heading text-2xl font-bold text-white sm:text-3xl">
              Are you a farmer group? Sell your harvest on KrishiHaat
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/85">
              List your upcoming seasonal batch, receive confirmed pre-orders in
              advance, and get paid directly.
            </p>
          </div>
          <Link href="/register?role=operator" className="shrink-0">
            <Button
              variant="secondary"
              size="lg"
              className="h-11 px-7 text-sm font-semibold"
            >
              Register
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
