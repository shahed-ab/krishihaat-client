import type {
  BatchStatus,
  OrderStatus,
  PaymentRecordStatus,
  PaymentStatus,
} from "@/types";

export type AnyStatus =
  | OrderStatus
  | PaymentStatus
  | BatchStatus
  | PaymentRecordStatus;

interface StatusBadgeProps {
  status: AnyStatus;
  kind?: "order" | "payment" | "batch" | "transaction";
}

const LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
  failed: "Failed",
  unpaid: "Unpaid",
  paid: "Paid",
  refund_pending: "Refund Pending",
  open: "Open",
  VALID: "Valid",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
};

const STYLES: Record<string, string> = {
  pending: "bg-status-pending/15 text-amber-800",
  confirmed: "bg-status-confirmed/15 text-status-confirmed",
  dispatched: "bg-status-dispatched/15 text-status-dispatched",
  delivered: "bg-status-delivered/15 text-status-delivered",
  cancelled: "bg-status-cancelled/15 text-status-cancelled",
  failed: "bg-status-failed/15 text-status-failed",
  unpaid: "bg-status-unpaid/15 text-status-unpaid",
  paid: "bg-status-paid/15 text-status-paid",
  refund_pending: "bg-status-refund-pending/15 text-status-refund-pending",
  open: "bg-status-open/15 text-status-open",
  VALID: "bg-status-paid/15 text-status-paid",
  FAILED: "bg-status-failed/15 text-status-failed",
  CANCELLED: "bg-status-cancelled/15 text-status-cancelled",
};

export function StatusBadge({ status, kind }: StatusBadgeProps) {
  let colorClass = STYLES[status] ?? "bg-muted text-muted-foreground";
  if (kind === "batch" && status === "delivered") {
    colorClass = "bg-status-delivered-dark/15 text-status-delivered-dark";
  }

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${colorClass}`}
    >
      {LABELS[status] ?? status}
    </span>
  );
}
