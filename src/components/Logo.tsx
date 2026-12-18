import Link from "next/link";
import { ShoppingBasket } from "lucide-react";

interface LogoProps {
  href?: string;
}

export function Logo({ href = "/" }: LogoProps) {
  return (
    <Link
      href={href}
      className="inline-flex shrink-0 items-center gap-2 text-foreground transition-opacity hover:opacity-90"
    >
      <span className="flex size-8 items-center justify-center rounded-button bg-primary text-primary-foreground">
        <ShoppingBasket className="size-4" />
      </span>
      <span className="font-heading text-lg font-bold tracking-tight">
        KrishiHaat
      </span>
    </Link>
  );
}
