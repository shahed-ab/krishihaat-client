"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  ChevronDown,
  Home,
  MapPin,
  ShieldCheck,
  ShoppingBasket,
  Tractor,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const BUYER_STEPS = [
  {
    title: "Browse Upcoming Harvests",
    desc: "Filter by crop, district, or harvest date to find seasonal lots.",
  },
  {
    title: "Pre-order Your Quantity in kg",
    desc: "Reserve exact weight starting from the batch minimum order.",
  },
  {
    title: "Pay Securely in BDT",
    desc: "Your funds stay protected until the harvest is weighed and dispatched.",
  },
  {
    title: "Receive Fresh After Harvest",
    desc: "Track status from Confirmed to Dispatched to Delivered at your door.",
  },
];

const OPERATOR_STEPS = [
  {
    title: "Register & Verify Your Collective",
    desc: "Complete field verification with our agronomy team to earn the Verified badge.",
  },
  {
    title: "List Your Harvest Batch",
    desc: "Set your fair per-kg price in BDT, total kg available, and target harvest date.",
  },
  {
    title: "Harvest to Confirmed Orders",
    desc: "Pick and grade only what is already pre-ordered, reducing post-harvest waste.",
  },
  {
    title: "Dispatch & Receive Direct Payout",
    desc: "Hand off packed crates to logistics partners and receive prompt settlement.",
  },
];

const VALUES = [
  {
    title: "Fair price",
    description:
      "Growers set transparent per-kg rates and keep up to 85% of every order, while families pay less than city retail.",
    icon: Banknote,
  },
  {
    title: "Traceability",
    description:
      "Every batch carries the exact district, cooperative name, operator, and harvest date so you know where your food comes from.",
    icon: MapPin,
  },
  {
    title: "Trust",
    description:
      "Every collective is field-vetted and every pre-order is backed by our harvest-guarantee refund policy.",
    icon: ShieldCheck,
  },
];

const ABOUT_STATS = [
  { value: "148+", label: "Verified Farmer Groups" },
  { value: "34", label: "Districts Covered" },
  { value: "84,500 kg", label: "Harvest Pre-Ordered" },
  { value: "98.4%", label: "On-Time Delivery Rate" },
];

const FAQS = [
  {
    q: "1. How does pre-order payment work?",
    a: "You pay securely in BDT via bKash, Nagad, or card when placing your pre-order. KrishiHaat holds the payment securely and releases funds to the farmer group once your harvest batch is weighed, packed, and dispatched.",
  },
  {
    q: "2. What happens if a harvest fails or yields less than expected?",
    a: "If an operator has to cancel a harvest batch due to weather or crop conditions, every confirmed paid order automatically moves to Refund Pending and receives a full refund.",
  },
  {
    q: "3. How is delivery handled after harvest day?",
    a: "Once the farmer group marks a batch as Dispatched, insulated crates or sacks leave the district collection center directly for your delivery address.",
  },
  {
    q: "4. How are farmer groups verified?",
    a: "Our admin and agronomy team reviews each operator's cooperative registration, district origin, and orchard/farm details before granting the Verified badge required to publish batches.",
  },
  {
    q: "5. Why is there a minimum order in kg?",
    a: "Setting a small minimum order weight keeps farm-gate sorting and direct-from-district crate shipping affordable without wholesale markups.",
  },
];

export default function AboutPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
      {/* Intro */}
      <section className="max-w-3xl">
        <h1 className="font-heading text-4xl font-bold leading-tight text-foreground sm:text-5xl">
          Bringing the Farm to Your Home
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
          Across Bangladesh, families pay high retail prices for produce that
          has spent days passing through crowded wholesale depots, while the
          farmers who grew it earn only a fraction of the value. KrishiHaat was
          built to fix that connection—letting households pre-order seasonal
          harvests directly from verified farmer collectives before picking day.
        </p>
      </section>

      {/* Why We Built KrishiHaat */}
      <section>
        <h2 className="mb-6 font-heading text-2xl font-bold text-foreground sm:text-3xl">
          Why We Built KrishiHaat
        </h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-card border border-border bg-card p-6 shadow-sm">
            <span className="inline-block rounded-full bg-muted px-3 py-1 text-[11px] font-semibold text-muted-foreground">
              Traditional Supply Chain
            </span>
            <h3 className="mt-3 font-heading text-xl font-bold text-foreground">
              4+ Middlemen Between Orchard and Kitchen
            </h3>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-medium text-foreground">
              {[
                "Farmer",
                "Faria (Broker)",
                "Aratdar",
                "Wholesaler",
                "Retailer",
                "Buyer",
              ].map((step, idx, arr) => (
                <div key={step} className="flex items-center gap-2">
                  <span className="rounded-button border border-border bg-background px-2.5 py-1">
                    {step}
                  </span>
                  {idx < arr.length - 1 && (
                    <ArrowRight className="size-3.5 text-muted-foreground" />
                  )}
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Multiple handoffs add 40%–60% in markups, delay transit by days,
              and encourage premature chemical ripening.
            </p>
          </div>

          <div className="rounded-card border border-primary/25 bg-primary/8 p-6 shadow-sm">
            <span className="inline-block rounded-full bg-card px-3 py-1 text-[11px] font-semibold text-primary">
              The KrishiHaat Way
            </span>
            <h3 className="mt-3 font-heading text-xl font-bold text-foreground">
              Direct Harvest Pre-Order
            </h3>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm font-semibold text-foreground">
              <span className="inline-flex items-center gap-2 rounded-button border border-primary/25 bg-card px-3.5 py-2">
                <Tractor className="size-4 text-primary" />
                Verified Farmer Group
              </span>
              <ArrowRight className="size-4 text-primary" />
              <span className="inline-flex items-center gap-2 rounded-button border border-primary/25 bg-card px-3.5 py-2">
                <Home className="size-4 text-primary" />
                Your Home
              </span>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Farmers receive fair upfront commitment before harvest day, and
              you get traceable, naturally ripened produce at lower cost.
            </p>
          </div>
        </div>
      </section>

      {/* How KrishiHaat Works */}
      <section>
        <h2 className="mb-6 font-heading text-2xl font-bold text-foreground sm:text-3xl">
          How KrishiHaat Works
        </h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-card border border-border bg-card p-6 shadow-sm">
            <h3 className="flex items-center gap-2 font-heading text-lg font-bold text-foreground">
              <ShoppingBasket className="size-5 text-primary" />
              For Buyers
            </h3>
            <ol className="mt-5 space-y-4">
              {BUYER_STEPS.map((item, idx) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-card border border-border bg-card p-6 shadow-sm">
            <h3 className="flex items-center gap-2 font-heading text-lg font-bold text-foreground">
              <Tractor className="size-5 text-primary" />
              For Farmer Groups
            </h3>
            <ol className="mt-5 space-y-4">
              {OPERATOR_STEPS.map((item, idx) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section>
        <h2 className="mb-6 font-heading text-2xl font-bold text-foreground sm:text-3xl">
          Our Values
        </h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {VALUES.map((val) => {
            const Icon = val.icon;
            return (
              <div
                key={val.title}
                className="rounded-card border border-border bg-card p-5 shadow-sm"
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-secondary/20 text-primary">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-4 font-heading text-lg font-bold text-foreground">
                  {val.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {val.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Stats Strip */}
      <section className="grid grid-cols-2 gap-6 rounded-card border border-border bg-card px-6 py-5 shadow-sm sm:px-8 lg:grid-cols-4">
        {ABOUT_STATS.map((stat) => (
          <div key={stat.label}>
            <p className="font-heading text-2xl font-bold text-primary sm:text-[1.75rem]">
              {stat.value}
            </p>
            <p className="mt-0.5 text-xs font-medium text-muted-foreground">
              {stat.label}
            </p>
          </div>
        ))}
      </section>

      {/* FAQ */}
      <section>
        <h2 className="mb-6 font-heading text-2xl font-bold text-foreground sm:text-3xl">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="rounded-card border border-border bg-card shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-foreground"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`size-4 shrink-0 text-muted-foreground transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="border-t border-border px-5 py-3.5 text-sm leading-relaxed text-muted-foreground">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="rounded-card bg-primary px-6 py-10 text-primary-foreground shadow-sm sm:px-10">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="max-w-lg font-heading text-2xl font-bold text-white sm:text-3xl">
              Ready to taste this season&apos;s freshest harvest?
            </h2>
            <p className="mt-2 max-w-lg text-sm text-white/85">
              Explore open batches from 34 districts or register your farmer
              collective to reach buyers directly.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/batches">
              <Button variant="secondary" className="h-10 px-5 font-semibold">
                Browse Harvests
              </Button>
            </Link>
            <Link href="/register">
              <Button
                variant="outline"
                className="h-10 border-white/40 bg-transparent px-5 font-semibold text-white hover:bg-white/10"
              >
                Register
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
