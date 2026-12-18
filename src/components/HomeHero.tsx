"use client";

import Image from "next/image";
import Link from "next/link";
import { Sprout } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";

const HERO_STATS = [
  { value: "148+", label: "Verified Farmer Groups" },
  { value: "34", label: "Districts" },
  { value: "84,500 kg", label: "Kg Pre-ordered" },
  { value: "6,200+", label: "Happy Buyers" },
];

export function HomeHero() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6 lg:px-8 lg:pt-14 lg:pb-16">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="lg:col-span-6"
        >
          <h1 className="font-heading text-4xl font-bold leading-[1.12] tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem]">
            Pre-Order This Season&apos;s Harvest, Straight From the Farmer
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Skip middlemen and lock in fair harvest-gate prices directly with
            verified Bangladeshi farmer groups. Freshly picked to order, weighed
            in kg, and delivered to your door.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/batches">
              <Button size="lg" className="h-11 px-6 text-sm font-semibold">
                Browse Harvests
              </Button>
            </Link>
            <Link href="/register">
              <Button
                variant="outline"
                size="lg"
                className="h-11 px-6 text-sm font-semibold"
              >
                Sell Your Harvest
              </Button>
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.1, ease: "easeOut" }}
          className="lg:col-span-6"
        >
          <div className="relative overflow-hidden rounded-card border border-border bg-card shadow-md">
            <Image
              src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1000&q=80"
              alt="Fresh seasonal harvest straight from verified Bangladeshi farms"
              width={1000}
              height={750}
              priority
              className="h-[300px] w-full object-cover sm:h-[380px] lg:h-[420px]"
            />
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.25, ease: "easeOut" }}
              className="absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-card border border-border bg-card/95 px-4 py-3 shadow-lg backdrop-blur-sm sm:right-auto"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary/20 text-primary">
                <Sprout className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  2,000 kg Himsagar Mango
                </p>
                <p className="text-xs text-muted-foreground">
                  Harvest 10 Jan ·{" "}
                  <span className="font-semibold text-foreground">
                    ৳140/kg
                  </span>
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
        className="mt-10 grid grid-cols-2 gap-6 rounded-card border border-border bg-card px-6 py-5 shadow-sm sm:px-8 lg:mt-12 lg:grid-cols-4"
      >
        {HERO_STATS.map((stat) => (
          <div key={stat.label}>
            <p className="font-heading text-2xl font-bold text-primary sm:text-[1.75rem]">
              {stat.value}
            </p>
            <p className="mt-0.5 text-xs font-medium text-muted-foreground">
              {stat.label}
            </p>
          </div>
        ))}
      </motion.div>
    </section>
  );
}
