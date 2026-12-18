import { Suspense } from "react";
import { BatchDetailsView } from "@/components/BatchDetailsView";

async function BatchDetailsLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BatchDetailsView batchId={id} />;
}

function BatchDetailsFallback() {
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

export default function BatchDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<BatchDetailsFallback />}>
      <BatchDetailsLoader params={params} />
    </Suspense>
  );
}
