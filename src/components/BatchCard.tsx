"use client";

import Image from "next/image";
import Link from "next/link";
import { Calendar, MapPin } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Batch } from "@/types";

interface BatchCardProps {
  batch: Batch;
  index?: number;
}

export function BatchCard({ batch, index = 0 }: BatchCardProps) {
  const isSoldOut = batch.availableKg <= 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
      whileHover={{ y: -4 }}
      className="group flex h-full flex-col overflow-hidden rounded-card border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="relative h-48 w-full shrink-0 overflow-hidden bg-muted">
        <Image
          src={batch.image}
          alt={batch.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {isSoldOut && (
          <span className="absolute top-3 right-3 rounded-full bg-status-failed px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
            Sold Out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
            {batch.cropName}
          </span>
          <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3.5" />
            {batch.district}
          </span>
        </div>

        <h3 className="mt-2.5 line-clamp-2 font-heading text-lg font-bold leading-snug text-foreground">
          {batch.title}
        </h3>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {batch.farmName}
        </p>

        <div className="mt-4 flex items-baseline justify-between border-t border-border/70 pt-3">
          <div>
            <span className="font-heading text-lg font-bold text-foreground">
              {formatCurrency(batch.pricePerKg)}
            </span>
            <span className="text-xs text-muted-foreground">/kg</span>
          </div>
          <span
            className={`text-xs font-medium ${
              isSoldOut ? "text-status-failed" : "text-muted-foreground"
            }`}
          >
            {isSoldOut
              ? "0 kg left"
              : `${batch.availableKg.toLocaleString()} kg left`}
          </span>
        </div>

        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Calendar className="size-3.5 shrink-0" />
          <span>Harvest: {formatDate(batch.harvestDate)}</span>
        </div>

        <div className="mt-auto pt-4">
          {isSoldOut ? (
            <Button
              disabled
              variant="outline"
              className="w-full cursor-not-allowed border-border text-muted-foreground"
            >
              Sold Out
            </Button>
          ) : (
            <Link href={`/batches/${batch._id}`} className="block">
              <Button className="w-full">View Details</Button>
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}
