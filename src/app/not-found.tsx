import Link from "next/link";
import { Home, Wheat } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <div className="rounded-card border border-border bg-card px-6 py-12 text-center shadow-sm sm:px-10">
        <div className="mx-auto flex size-28 items-center justify-center rounded-card border border-border bg-background text-primary">
          <Wheat className="size-12" />
        </div>

        <h1 className="mt-6 font-heading text-5xl font-bold text-primary">
          404
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          This field is empty. The page you are looking for doesn&apos;t exist
        </p>

        <Link href="/" className="mt-6 inline-block">
          <Button className="h-10 gap-2 px-6 font-semibold">
            <Home className="size-4" />
            Back to Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
