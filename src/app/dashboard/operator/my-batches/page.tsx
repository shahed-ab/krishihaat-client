"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertCircle, AlertTriangle, Package, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/ConfirmModal";
import { DataTable, type DataTableColumn } from "@/components/DataTable";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { formatCurrency, formatDate } from "@/lib/format";
import { operatorService } from "@/services";
import type { Batch } from "@/types";

export default function MyBatchesPage() {
  const { user } = useSession();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyBatchId, setBusyBatchId] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Batch | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Batch | null>(null);
  const [statusTarget, setStatusTarget] = useState<{
    batch: Batch;
    nextStatus: "dispatched" | "delivered";
  } | null>(null);
  const [editTarget, setEditTarget] = useState<Batch | null>(null);

  const [editTitle, setEditTitle] = useState("");
  const [editHarvestDate, setEditHarvestDate] = useState("");
  const [editPricePerKg, setEditPricePerKg] = useState("");
  const [editTotalKg, setEditTotalKg] = useState("");
  const [editError, setEditError] = useState<string | null>(null);

  const loadBatches = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const list = await operatorService.getMyBatches(user.email);
      setBatches(list);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadBatches();
  }, [loadBatches]);

  useEffect(() => {
    if (!editTarget && !cancelTarget) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !busyBatchId) {
        setEditTarget(null);
        setCancelTarget(null);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editTarget, cancelTarget, busyBatchId]);

  if (!user) return null;

  function openEditModal(batch: Batch) {
    setEditTarget(batch);
    setEditTitle(batch.title);
    setEditHarvestDate(batch.harvestDate);
    setEditPricePerKg(String(batch.pricePerKg));
    setEditTotalKg(String(batch.totalKg));
    setEditError(null);
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!user || !editTarget) return;

    const soldKg = editTarget.totalKg - editTarget.availableKg;
    const parsedPrice = Number(editPricePerKg);
    const parsedTotal = Number(editTotalKg);

    if (!editTitle.trim()) {
      setEditError("Batch title is required.");
      return;
    }
    if (!editHarvestDate) {
      setEditError("Harvest date is required.");
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setEditError("Price per kg must be greater than 0.");
      return;
    }
    if (Number.isNaN(parsedTotal) || parsedTotal < soldKg) {
      setEditError(
        `Total kg cannot be lower than kg already sold (${soldKg} kg sold).`
      );
      return;
    }

    setEditError(null);
    setBusyBatchId(editTarget._id);
    try {
      const updated = await operatorService.updateBatch(
        user.email,
        editTarget._id,
        {
          title: editTitle.trim(),
          harvestDate: editHarvestDate,
          pricePerKg: parsedPrice,
          totalKg: parsedTotal,
        }
      );
      setBatches((prev) =>
        prev.map((b) => (b._id === updated._id ? updated : b))
      );
      toast.success("Harvest batch updated!");
      setEditTarget(null);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to update batch.";
      setEditError(msg);
      toast.error(msg);
    } finally {
      setBusyBatchId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!user || !deleteTarget) return;
    setBusyBatchId(deleteTarget._id);
    try {
      await operatorService.deleteBatch(user.email, deleteTarget._id);
      setBatches((prev) => prev.filter((b) => b._id !== deleteTarget._id));
      toast.success("Batch deleted successfully.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to delete batch."
      );
      setDeleteTarget(null);
    } finally {
      setBusyBatchId(null);
    }
  }

  async function handleStatusTransition(
    batch: Batch,
    nextStatus: "dispatched" | "delivered" | "cancelled"
  ) {
    if (!user) return;
    setBusyBatchId(batch._id);
    try {
      const updated = await operatorService.updateBatchStatus(
        user.email,
        batch._id,
        nextStatus
      );
      setBatches((prev) =>
        prev.map((b) => (b._id === updated._id ? updated : b))
      );
      if (nextStatus === "cancelled") {
        toast.success(
          "Batch cancelled. Paid orders are now marked Refund Pending."
        );
        setCancelTarget(null);
      } else {
        toast.success(`Batch marked as ${nextStatus}.`);
        setStatusTarget(null);
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update batch status."
      );
    } finally {
      setBusyBatchId(null);
    }
  }

  function renderActions(row: Batch) {
    const isBusy = busyBatchId === row._id;
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <Link href={`/dashboard/operator/my-batches/${row._id}`}>
          <Button variant="outline" size="xs">
            View Orders
          </Button>
        </Link>
        {row.status === "open" && (
          <Button
            type="button"
            variant="outline"
            size="xs"
            disabled={isBusy}
            onClick={() => openEditModal(row)}
            className="border-border text-foreground hover:bg-muted"
          >
            Edit
          </Button>
        )}
        <Button
          type="button"
          variant="destructive"
          size="xs"
          disabled={isBusy}
          onClick={() => setDeleteTarget(row)}
        >
          Delete
        </Button>
        {row.status === "open" && (
          <>
            <Button
              type="button"
              size="xs"
              disabled={isBusy}
              onClick={() =>
                setStatusTarget({ batch: row, nextStatus: "dispatched" })
              }
            >
              Mark Dispatched
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="xs"
              disabled={isBusy}
              onClick={() => setCancelTarget(row)}
            >
              Cancel Batch
            </Button>
          </>
        )}
        {row.status === "dispatched" && (
          <Button
            type="button"
            size="xs"
            disabled={isBusy}
            onClick={() =>
              setStatusTarget({ batch: row, nextStatus: "delivered" })
            }
          >
            Mark Delivered
          </Button>
        )}
      </div>
    );
  }

  const columns: DataTableColumn<Batch>[] = [
    {
      key: "image",
      header: "Image",
      render: (row) => (
        <div className="relative size-12 overflow-hidden rounded-button border border-border bg-muted">
          <Image
            src={row.image}
            alt={row.title}
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>
      ),
    },
    {
      key: "title",
      header: "Title",
      render: (row) => (
        <span className="font-semibold text-foreground">{row.title}</span>
      ),
    },
    {
      key: "cropName",
      header: "Crop",
      render: (row) => (
        <span className="text-muted-foreground">{row.cropName}</span>
      ),
    },
    {
      key: "harvestDate",
      header: "Harvest Date",
      render: (row) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {formatDate(row.harvestDate)}
        </span>
      ),
    },
    {
      key: "sold",
      header: "Sold / Total Kg",
      render: (row) => {
        const soldKg = row.totalKg - row.availableKg;
        const pct =
          row.totalKg > 0 ? Math.round((soldKg / row.totalKg) * 100) : 0;
        return (
          <div className="min-w-28">
            <p className="text-xs font-medium text-foreground">
              {soldKg.toLocaleString()} / {row.totalKg.toLocaleString()} kg
            </p>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
              />
            </div>
          </div>
        );
      },
    },
    {
      key: "pricePerKg",
      header: "Price / Kg",
      render: (row) => (
        <span className="font-semibold">{formatCurrency(row.pricePerKg)}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} kind="batch" />,
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => renderActions(row),
    },
  ];

  const editSoldKg = editTarget
    ? editTarget.totalKg - editTarget.availableKg
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground">
            My Batches
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your seasonal harvest batches, update delivery statuses, and
            inspect buyer pre-orders.
          </p>
        </div>

        {user.isVerified && (
          <Link href="/dashboard/operator/add-batch">
            <Button className="gap-1.5 font-semibold">
              <Plus className="size-4" />
              Add Batch
            </Button>
          </Link>
        )}
      </div>

      {isLoading ? (
        <div className="h-80 animate-pulse rounded-card border border-border bg-card" />
      ) : (
        <DataTable
          columns={columns}
          data={batches}
          keyExtractor={(row) => row._id}
          mobileCardRender={(row) => {
            const soldKg = row.totalKg - row.availableKg;
            return (
              <div className="space-y-3 rounded-card border border-border bg-card p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-button border border-border bg-muted">
                      <Image
                        src={row.image}
                        alt={row.title}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {row.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {row.cropName} · {formatDate(row.harvestDate)}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={row.status} kind="batch" />
                </div>

                <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs">
                  <span>
                    Sold: <strong>{soldKg}</strong> / {row.totalKg} kg
                  </span>
                  <span className="font-semibold text-foreground">
                    {formatCurrency(row.pricePerKg)}/kg
                  </span>
                </div>

                <div className="border-t border-border pt-3">
                  {renderActions(row)}
                </div>
              </div>
            );
          }}
          emptyState={
            <EmptyState
              icon={Package}
              title="No harvest batches yet"
              description="Create your first harvest batch to start accepting pre-orders from buyers."
              actionLabel={user.isVerified ? "Add Batch" : undefined}
              actionHref={
                user.isVerified ? "/dashboard/operator/add-batch" : undefined
              }
            />
          }
        />
      )}

      {/* Delete Batch Modal */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        variant="destructive"
        title="Delete Batch"
        description={`Are you sure you want to delete "${deleteTarget?.title ?? ""}"? This action cannot be undone.`}
        confirmLabel="Delete Batch"
        cancelLabel="Keep Batch"
        isLoading={Boolean(deleteTarget && busyBatchId === deleteTarget._id)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Status Transition Confirm Modal */}
      <ConfirmModal
        open={Boolean(statusTarget)}
        variant="default"
        title={
          statusTarget?.nextStatus === "delivered"
            ? "Mark Batch as Delivered"
            : "Mark Batch as Dispatched"
        }
        description={
          statusTarget?.nextStatus === "delivered"
            ? `Mark "${statusTarget.batch.title}" as delivered? All dispatched orders in this batch will be updated to delivered.`
            : `Mark "${statusTarget?.batch.title ?? ""}" as dispatched? All confirmed orders in this batch will be updated to dispatched.`
        }
        confirmLabel={
          statusTarget?.nextStatus === "delivered"
            ? "Confirm Delivered"
            : "Confirm Dispatched"
        }
        cancelLabel="Cancel"
        isLoading={Boolean(
          statusTarget && busyBatchId === statusTarget.batch._id
        )}
        onConfirm={() => {
          if (statusTarget) {
            handleStatusTransition(statusTarget.batch, statusTarget.nextStatus);
          }
        }}
        onCancel={() => setStatusTarget(null)}
      />

      {/* Cancel Batch Modal */}
      {cancelTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !busyBatchId) {
              setCancelTarget(null);
            }
          }}
        >
          <div className="w-full max-w-md rounded-card border border-border bg-card p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-status-pending/20 text-amber-800">
                <AlertTriangle className="size-4" />
              </span>
              <div className="flex-1">
                <h2 className="font-heading text-xl font-bold text-foreground">
                  Cancel Harvest Batch
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Cancelling &ldquo;{cancelTarget.title}&rdquo; will immediately
                  close it to new pre-orders.
                </p>
              </div>
              <button
                type="button"
                disabled={Boolean(busyBatchId)}
                onClick={() => setCancelTarget(null)}
                aria-label="Close modal"
                className="rounded-button p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-button border border-status-pending/40 bg-status-pending/15 px-3.5 py-2.5 text-xs font-semibold text-amber-900">
              <AlertCircle className="size-4 shrink-0" />
              <span>All paid orders will become Refund Pending</span>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                disabled={Boolean(busyBatchId)}
                onClick={() => setCancelTarget(null)}
              >
                Keep Open
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={Boolean(busyBatchId)}
                onClick={() => handleStatusTransition(cancelTarget, "cancelled")}
                className="font-semibold"
              >
                {busyBatchId === cancelTarget._id
                  ? "Cancelling..."
                  : "Confirm Cancel"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Harvest Batch Modal */}
      {editTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !busyBatchId) {
              setEditTarget(null);
            }
          }}
        >
          <div className="w-full max-w-md rounded-card border border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="font-heading text-xl font-bold text-foreground">
                Edit Harvest Batch
              </h2>
              <button
                type="button"
                disabled={Boolean(busyBatchId)}
                onClick={() => setEditTarget(null)}
                aria-label="Close modal"
                className="rounded-button p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="edit-title"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Batch Title
                </label>
                <input
                  id="edit-title"
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="h-10 w-full rounded-button border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="edit-date"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Harvest Date
                  </label>
                  <input
                    id="edit-date"
                    type="date"
                    value={editHarvestDate}
                    onChange={(e) => setEditHarvestDate(e.target.value)}
                    className="h-10 w-full rounded-button border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-price"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Price / Kg (৳)
                  </label>
                  <input
                    id="edit-price"
                    type="number"
                    min={1}
                    value={editPricePerKg}
                    onChange={(e) => setEditPricePerKg(e.target.value)}
                    className="h-10 w-full rounded-button border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-total-kg"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Total Kg
                </label>
                <input
                  id="edit-total-kg"
                  type="number"
                  min={editSoldKg}
                  value={editTotalKg}
                  onChange={(e) => setEditTotalKg(e.target.value)}
                  className="h-10 w-full rounded-button border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Total kg cannot be lower than kg already sold ({editSoldKg} kg
                  sold).
                </p>
              </div>

              {editError && (
                <p className="flex items-center gap-1.5 text-xs text-destructive">
                  <AlertCircle className="size-3.5 shrink-0" />
                  {editError}
                </p>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={Boolean(busyBatchId)}
                  onClick={() => setEditTarget(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={Boolean(busyBatchId)}
                  className="font-semibold"
                >
                  {busyBatchId === editTarget._id
                    ? "Saving..."
                    : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
