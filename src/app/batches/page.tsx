import { Suspense } from "react";
import { BatchesCatalog } from "@/components/BatchesCatalog";

function BatchesFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-10 w-64 animate-pulse rounded-button bg-muted" />
      <div className="mt-3 h-5 w-96 max-w-full animate-pulse rounded-button bg-muted" />
      <div className="mt-7 h-24 animate-pulse rounded-card border border-border bg-card" />
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-[390px] animate-pulse rounded-card border border-border bg-card"
          />
        ))}
      </div>
    </div>
  );
}

export default function BatchesPage() {
  return (
    <Suspense fallback={<BatchesFallback />}>
      <BatchesCatalog />
    </Suspense>
  );
}
