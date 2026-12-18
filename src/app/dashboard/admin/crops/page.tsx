"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { AlertCircle, Plus, Sprout, X } from "lucide-react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/ConfirmModal";
import { DataTable, type DataTableColumn } from "@/components/DataTable";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { cropService } from "@/services";
import type { Crop, CropCategory } from "@/types";

const CATEGORIES: CropCategory[] = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
];

const DEFAULT_CROP_IMAGE =
  "https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=800&q=80";

export default function ManageCropsPage() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyCropId, setBusyCropId] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Crop | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState<Crop | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<CropCategory>("Fruit");
  const [season, setSeason] = useState("");
  const [image, setImage] = useState(DEFAULT_CROP_IMAGE);
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadCrops = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await cropService.getCrops();
      setCrops(list);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCrops();
  }, [loadCrops]);

  useEffect(() => {
    if (!modalOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !isSaving) setModalOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen, isSaving]);

  function openAddModal() {
    setEditingCrop(null);
    setName("");
    setCategory("Fruit");
    setSeason("");
    setImage(DEFAULT_CROP_IMAGE);
    setDescription("");
    setIsActive(true);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(crop: Crop) {
    setEditingCrop(crop);
    setName(crop.name);
    setCategory(crop.category);
    setSeason(crop.season);
    setImage(crop.image);
    setDescription(crop.description);
    setIsActive(crop.isActive);
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSaveCrop(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !season.trim() || !description.trim()) {
      setFormError("Crop name, season, and description are required.");
      return;
    }

    setFormError(null);
    setIsSaving(true);
    try {
      if (editingCrop) {
        const updated = await cropService.updateCrop(editingCrop._id, {
          name: name.trim(),
          category,
          season: season.trim(),
          image: image.trim() || DEFAULT_CROP_IMAGE,
          description: description.trim(),
          isActive,
        });
        setCrops((prev) =>
          prev.map((c) => (c._id === updated._id ? updated : c))
        );
        toast.success(`Updated ${updated.name}`);
      } else {
        const created = await cropService.createCrop({
          name: name.trim(),
          category,
          season: season.trim(),
          image: image.trim() || DEFAULT_CROP_IMAGE,
          description: description.trim(),
          isActive,
        });
        setCrops((prev) => [created, ...prev]);
        toast.success(`Added ${created.name}`);
      }
      setModalOpen(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save crop.";
      setFormError(msg);
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleActive(crop: Crop) {
    setBannerError(null);
    setBusyCropId(crop._id);
    try {
      const updated = await cropService.toggleCropActive(crop._id);
      setCrops((prev) =>
        prev.map((c) => (c._id === updated._id ? updated : c))
      );
      toast.success(
        updated.isActive
          ? `${updated.name} activated`
          : `${updated.name} deactivated`
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update crop status."
      );
    } finally {
      setBusyCropId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setBannerError(null);
    setBusyCropId(deleteTarget._id);
    try {
      await cropService.deleteCrop(deleteTarget._id);
      setCrops((prev) => prev.filter((c) => c._id !== deleteTarget._id));
      toast.success(`Deleted ${deleteTarget.name}`);
      setDeleteTarget(null);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to delete crop.";
      setBannerError(msg);
      toast.error(msg);
      setDeleteTarget(null);
    } finally {
      setBusyCropId(null);
    }
  }

  function renderActions(row: Crop) {
    const isBusy = busyCropId === row._id;
    return (
      <div className="flex flex-wrap items-center gap-1.5">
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
        <Button
          type="button"
          variant={row.isActive ? "outline" : "default"}
          size="xs"
          disabled={isBusy}
          onClick={() => handleToggleActive(row)}
          className={
            row.isActive
              ? "border-border text-foreground hover:bg-muted"
              : ""
          }
        >
          {row.isActive ? "Deactivate" : "Activate"}
        </Button>
        <Button
          type="button"
          variant="destructive"
          size="xs"
          disabled={isBusy}
          onClick={() => setDeleteTarget(row)}
        >
          Delete
        </Button>
      </div>
    );
  }

  const columns: DataTableColumn<Crop>[] = [
    {
      key: "image",
      header: "Image",
      render: (row) => (
        <div className="relative size-12 overflow-hidden rounded-button border border-border bg-muted">
          <Image
            src={row.image}
            alt={row.name}
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>
      ),
    },
    {
      key: "name",
      header: "Name",
      render: (row) => (
        <span className="font-semibold text-foreground">{row.name}</span>
      ),
    },
    {
      key: "category",
      header: "Category",
      render: (row) => (
        <span className="text-muted-foreground">{row.category}</span>
      ),
    },
    {
      key: "season",
      header: "Season",
      render: (row) => (
        <span className="text-muted-foreground">{row.season}</span>
      ),
    },
    {
      key: "isActive",
      header: "Status",
      render: (row) => (
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            row.isActive
              ? "bg-status-paid/15 text-status-paid"
              : "bg-status-cancelled/15 text-status-cancelled"
          }`}
        >
          {row.isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => renderActions(row),
    },
  ];

  return (
    <div className="space-y-6">
      {bannerError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-card border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="size-4 shrink-0" />
            <span>{bannerError}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerError(null)}
            aria-label="Dismiss error"
            className="rounded-button p-1 hover:bg-destructive/10"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground">
            Manage Crops
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Configure active seasonal crops, categories, and harvest
            availability for operators.
          </p>
        </div>

        <Button onClick={openAddModal} className="gap-1.5 font-semibold">
          <Plus className="size-4" />
          Add Crop
        </Button>
      </div>

      {isLoading ? (
        <div className="h-80 animate-pulse rounded-card border border-border bg-card" />
      ) : (
        <DataTable
          columns={columns}
          data={crops}
          keyExtractor={(row) => row._id}
          mobileCardRender={(row) => (
            <div className="space-y-3 rounded-card border border-border bg-card p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-button border border-border bg-muted">
                    <Image
                      src={row.image}
                      alt={row.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {row.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {row.category} · {row.season}
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    row.isActive
                      ? "bg-status-paid/15 text-status-paid"
                      : "bg-status-cancelled/15 text-status-cancelled"
                  }`}
                >
                  {row.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="border-t border-border pt-3">
                {renderActions(row)}
              </div>
            </div>
          )}
          emptyState={
            <EmptyState
              icon={Sprout}
              title="No crops configured"
              description="Add seasonal crops so verified operators can create harvest batches."
              actionLabel="Add Crop"
              onAction={openAddModal}
            />
          }
        />
      )}

      {/* Add / Edit Crop Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSaving) setModalOpen(false);
          }}
        >
          <div className="w-full max-w-lg rounded-card border border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="font-heading text-xl font-bold text-foreground">
                {editingCrop ? "Edit Crop" : "Add Crop"}
              </h2>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-button p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCrop} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="crop-name"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Crop Name
                  </label>
                  <input
                    id="crop-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Himsagar Mango"
                    className="h-10 w-full rounded-button border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="crop-category"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Category
                  </label>
                  <select
                    id="crop-category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as CropCategory)
                    }
                    className="h-10 w-full rounded-button border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="crop-season"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Season
                  </label>
                  <input
                    id="crop-season"
                    type="text"
                    value={season}
                    onChange={(e) => setSeason(e.target.value)}
                    placeholder="Summer (May–Jul)"
                    className="h-10 w-full rounded-button border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="crop-image"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Image URL
                  </label>
                  <input
                    id="crop-image"
                    type="url"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="h-10 w-full rounded-button border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="crop-desc"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Description
                </label>
                <textarea
                  id="crop-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe variety, origin, and seasonal harvest traits..."
                  className="w-full rounded-button border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="size-4 accent-primary"
                />
                <span>Active (visible to operators when creating batches)</span>
              </label>

              {formError && (
                <p className="flex items-center gap-1.5 text-xs text-destructive">
                  <AlertCircle className="size-3.5 shrink-0" />
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2.5 border-t border-border pt-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSaving}
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSaving}
                  className="font-semibold"
                >
                  {isSaving ? "Saving..." : "Save Crop"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Crop Confirm Modal */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        variant="destructive"
        title="Delete Crop"
        description={`Are you sure you want to delete ${deleteTarget?.name ?? "this crop"}?`}
        confirmLabel="Delete Crop"
        cancelLabel="Cancel"
        isLoading={Boolean(deleteTarget && busyCropId === deleteTarget._id)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
