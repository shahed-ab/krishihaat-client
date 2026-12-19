"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  Lock,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { aiService, batchService, cropService, operatorService } from "@/services";
import type { Crop } from "@/types";

interface AddBatchErrors {
  cropId?: string;
  title?: string;
  description?: string;
  district?: string;
  harvestDate?: string;
  totalKg?: string;
  pricePerKg?: string;
  minOrderKg?: string;
  deliveryCharge?: string;
}

export default function AddBatchPage() {
  const router = useRouter();
  const { user } = useSession();

  const [crops, setCrops] = useState<Crop[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [isLoadingMeta, setIsLoadingMeta] = useState(true);

  const [cropId, setCropId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [district, setDistrict] = useState(user?.district || "");
  const [imageUrl, setImageUrl] = useState("");
  const [harvestDate, setHarvestDate] = useState("");
  const [totalKg, setTotalKg] = useState("200");
  const [pricePerKg, setPricePerKg] = useState("120");
  const [minOrderKg, setMinOrderKg] = useState("5");
  const [deliveryCharge, setDeliveryCharge] = useState("100");
  const [priceRationale, setPriceRationale] = useState<string | null>(null);

  const [errors, setErrors] = useState<AddBatchErrors>({});
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [isSuggestingPrice, setIsSuggestingPrice] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user || !user.isVerified) {
      setIsLoadingMeta(false);
      return;
    }
    let active = true;
    Promise.all([
      cropService.getCrops({ activeOnly: true }),
      batchService.getDistricts(),
    ])
      .then(([activeCrops, districtList]) => {
        if (!active) return;
        setCrops(activeCrops);
        setDistricts(districtList);
        if (activeCrops.length > 0) {
          setCropId(activeCrops[0]._id);
          setImageUrl(activeCrops[0].image);
        }
        if (!district && user.district) {
          setDistrict(user.district);
        }
      })
      .finally(() => {
        if (active) setIsLoadingMeta(false);
      });

    return () => {
      active = false;
    };
  }, [user, district]);

  if (!user) return null;

  if (!user.isVerified) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground">
            Add New Harvest Batch
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Publish an upcoming seasonal harvest so buyers across Bangladesh
            can pre-order directly from your farm.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-md rounded-card border border-border bg-card p-8 text-center shadow-sm">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-status-pending/20 text-amber-800">
            <Lock className="size-6" />
          </div>
          <h2 className="mt-4 font-heading text-2xl font-bold text-foreground">
            Verification required
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Your operator account is waiting for admin verification. You can
            create and publish harvest batches once your farmer group is
            verified.
          </p>
          <Link href="/dashboard/operator" className="mt-6 inline-block">
            <Button variant="outline" className="px-6 font-semibold">
              Back to Overview
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const selectedCrop = crops.find((c) => c._id === cropId);
  const todayUtc = new Date();
  todayUtc.setUTCHours(0, 0, 0, 0);
  const todayStr = todayUtc.toISOString().slice(0, 10);
  const tomorrowUtc = new Date(todayUtc.getTime() + 24 * 60 * 60 * 1000);
  const tomorrowStr = tomorrowUtc.toISOString().slice(0, 10);

  function handleCropChange(nextCropId: string) {
    setCropId(nextCropId);
    const matched = crops.find((c) => c._id === nextCropId);
    if (matched) {
      setImageUrl(matched.image);
    }
  }

  async function handleAiWriteDescription() {
    if (!selectedCrop) {
      toast.error("Please select a crop first.");
      return;
    }
    setIsGeneratingDesc(true);
    try {
      const text = await aiService.generateBatchDescription({
        cropName: selectedCrop.name,
        district: district || user?.district || "",
        harvestDate,
      });
      setDescription(text);
      setErrors((prev) => ({ ...prev, description: undefined }));
      toast.success("AI description generated!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not generate description."
      );
    } finally {
      setIsGeneratingDesc(false);
    }
  }

  async function handleAiSuggestPrice() {
    if (!selectedCrop) {
      toast.error("Please select a crop first.");
      return;
    }
    setIsSuggestingPrice(true);
    try {
      const res = await aiService.suggestBatchPrice({
        cropName: selectedCrop.name,
        category: selectedCrop.category,
        district,
      });
      setPricePerKg(String(res.suggestedPricePerKg));
      setPriceRationale(res.rationale);
      setErrors((prev) => ({ ...prev, pricePerKg: undefined }));
      toast.success(`Suggested price: ৳${res.suggestedPricePerKg}/kg`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not suggest price."
      );
    } finally {
      setIsSuggestingPrice(false);
    }
  }

  function validate(): boolean {
    const nextErrors: AddBatchErrors = {};

    if (!cropId) nextErrors.cropId = "Please select an active crop.";
    if (!title.trim()) nextErrors.title = "Batch title is required.";
    if (!description.trim()) {
      nextErrors.description = "Batch description is required.";
    }
    if (!district.trim()) nextErrors.district = "District is required.";

    if (!harvestDate) {
      nextErrors.harvestDate = "Harvest date is required.";
    } else if (harvestDate <= todayStr) {
      nextErrors.harvestDate = "Harvest date must be in the future.";
    }

    const parsedTotal = Number(totalKg);
    if (!totalKg || Number.isNaN(parsedTotal) || parsedTotal <= 0) {
      nextErrors.totalKg = "Total quantity must be greater than 0 kg.";
    }

    const parsedPrice = Number(pricePerKg);
    if (!pricePerKg || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      nextErrors.pricePerKg = "Price per kg must be greater than 0.";
    }

    const parsedMin = Number(minOrderKg);
    if (!minOrderKg || Number.isNaN(parsedMin) || parsedMin < 1) {
      nextErrors.minOrderKg = "Minimum order must be at least 1 kg.";
    } else if (
      !Number.isNaN(parsedTotal) &&
      parsedTotal > 0 &&
      parsedMin > parsedTotal
    ) {
      nextErrors.minOrderKg = "Minimum order cannot exceed total harvest kg.";
    }

    const parsedDelivery = Number(deliveryCharge);
    if (
      deliveryCharge === "" ||
      Number.isNaN(parsedDelivery) ||
      parsedDelivery < 0
    ) {
      nextErrors.deliveryCharge = "Delivery charge cannot be negative.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user || !validate()) return;

    setIsSubmitting(true);
    try {
      await operatorService.createBatch(user.email, {
        cropId,
        title: title.trim(),
        description: description.trim(),
        image: imageUrl.trim() || selectedCrop?.image,
        district: district.trim(),
        harvestDate,
        totalKg: Number(totalKg),
        pricePerKg: Number(pricePerKg),
        minOrderKg: Number(minOrderKg),
        deliveryCharge: Number(deliveryCharge),
      });
      toast.success("Harvest batch created successfully!");
      router.push("/dashboard/operator/my-batches");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create harvest batch."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold text-foreground">
          Add New Harvest Batch
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Publish an upcoming seasonal harvest so buyers across Bangladesh can
          pre-order directly from your farm.
        </p>
      </div>

      {isLoadingMeta ? (
        <div className="h-[540px] animate-pulse rounded-card border border-border bg-card" />
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-card border border-border bg-card p-6 shadow-sm sm:p-8"
        >
          {/* Operator Summary Strip */}
          <div className="grid grid-cols-1 gap-4 rounded-button border border-border bg-background p-4 sm:grid-cols-3">
            <div>
              <span className="mb-1 block text-xs font-semibold text-foreground">
                Operator Name
              </span>
              <input
                type="text"
                readOnly
                value={user.name}
                className="h-9 w-full cursor-not-allowed rounded-button border border-border bg-card px-3 text-sm text-muted-foreground focus:outline-none"
              />
            </div>
            <div>
              <span className="mb-1 block text-xs font-semibold text-foreground">
                Operator Email
              </span>
              <input
                type="text"
                readOnly
                value={user.email}
                className="h-9 w-full cursor-not-allowed rounded-button border border-border bg-card px-3 text-sm text-muted-foreground focus:outline-none"
              />
            </div>
            <div>
              <span className="mb-1 block text-xs font-semibold text-foreground">
                Farm / Collective Name
              </span>
              <input
                type="text"
                readOnly
                value={user.farmName || user.name}
                className="h-9 w-full cursor-not-allowed rounded-button border border-border bg-card px-3 text-sm text-muted-foreground focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Left column: Basics */}
            <div className="space-y-4">
              <h2 className="border-b border-border pb-2 font-heading text-xl font-bold text-foreground">
                Basics
              </h2>

              <div>
                <label
                  htmlFor="batch-crop"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Crop (Active Crops)
                </label>
                <select
                  id="batch-crop"
                  value={cropId}
                  onChange={(e) => handleCropChange(e.target.value)}
                  className="h-10 w-full rounded-button border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  {crops.map((crop) => (
                    <option key={crop._id} value={crop._id}>
                      {crop.name} ({crop.category})
                    </option>
                  ))}
                </select>
                {errors.cropId && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-destructive">
                    <AlertCircle className="size-3.5" />
                    {errors.cropId}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="batch-title"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Batch Title
                </label>
                <input
                  id="batch-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Charghat Orchard Lot #18"
                  className={`h-10 w-full rounded-button border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 ${
                    errors.title
                      ? "border-destructive focus:ring-destructive/20"
                      : "border-input focus:border-primary focus:ring-primary/20"
                  }`}
                />
                {errors.title && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-destructive">
                    <AlertCircle className="size-3.5" />
                    {errors.title}
                  </p>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="batch-description"
                    className="block text-xs font-semibold text-foreground"
                  >
                    Description
                  </label>
                  <button
                    type="button"
                    disabled={isGeneratingDesc}
                    onClick={handleAiWriteDescription}
                    className="inline-flex items-center gap-1.5 rounded-button border border-secondary/40 bg-secondary/15 px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/25 disabled:opacity-60"
                  >
                    <Sparkles className="size-3.5 text-primary" />
                    {isGeneratingDesc ? "Writing..." : "AI Write Description"}
                  </button>
                </div>
                <textarea
                  id="batch-description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe harvest quality, picking standards, and packaging..."
                  className={`w-full rounded-button border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 ${
                    errors.description
                      ? "border-destructive focus:ring-destructive/20"
                      : "border-input focus:border-primary focus:ring-primary/20"
                  }`}
                />
                {errors.description && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-destructive">
                    <AlertCircle className="size-3.5" />
                    {errors.description}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="batch-district"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  District
                </label>
                <select
                  id="batch-district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="h-10 w-full rounded-button border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">Select district</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                {errors.district && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-destructive">
                    <AlertCircle className="size-3.5" />
                    {errors.district}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="batch-image"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Batch Photo URL
                </label>
                <div className="flex items-center gap-3 rounded-button border border-border bg-background p-3">
                  {imageUrl && (
                    <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-button border border-border bg-muted">
                      <Image
                        src={imageUrl}
                        alt="Batch preview"
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <input
                    id="batch-image"
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="h-9 w-full rounded-button border border-input bg-card px-3 text-xs text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Right column: Harvest & Pricing */}
            <div className="space-y-4">
              <h2 className="border-b border-border pb-2 font-heading text-xl font-bold text-foreground">
                Harvest &amp; Pricing
              </h2>

              <div>
                <label
                  htmlFor="batch-date"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Harvest Date
                </label>
                <input
                  id="batch-date"
                  type="date"
                  min={tomorrowStr}
                  value={harvestDate}
                  onChange={(e) => setHarvestDate(e.target.value)}
                  className={`h-10 w-full rounded-button border bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 ${
                    errors.harvestDate
                      ? "border-destructive focus:ring-destructive/20"
                      : "border-input focus:border-primary focus:ring-primary/20"
                  }`}
                />
                {errors.harvestDate && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-destructive">
                    <AlertCircle className="size-3.5" />
                    {errors.harvestDate}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="batch-total-kg"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Total Harvest Quantity (kg)
                </label>
                <input
                  id="batch-total-kg"
                  type="number"
                  min={1}
                  value={totalKg}
                  onChange={(e) => setTotalKg(e.target.value)}
                  className={`h-10 w-full rounded-button border bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 ${
                    errors.totalKg
                      ? "border-destructive focus:ring-destructive/20"
                      : "border-input focus:border-primary focus:ring-primary/20"
                  }`}
                />
                {errors.totalKg && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-destructive">
                    <AlertCircle className="size-3.5" />
                    {errors.totalKg}
                  </p>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="batch-price"
                    className="block text-xs font-semibold text-foreground"
                  >
                    Price per Kg (৳ BDT)
                  </label>
                  <button
                    type="button"
                    disabled={isSuggestingPrice}
                    onClick={handleAiSuggestPrice}
                    className="inline-flex items-center gap-1.5 rounded-button bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground transition-colors hover:bg-secondary/90 disabled:opacity-60"
                  >
                    <Lightbulb className="size-3.5" />
                    {isSuggestingPrice ? "Suggesting..." : "Suggest Price"}
                  </button>
                </div>
                <input
                  id="batch-price"
                  type="number"
                  min={1}
                  value={pricePerKg}
                  onChange={(e) => setPricePerKg(e.target.value)}
                  className={`h-10 w-full rounded-button border bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 ${
                    errors.pricePerKg
                      ? "border-destructive focus:ring-destructive/20"
                      : "border-input focus:border-primary focus:ring-primary/20"
                  }`}
                />
                {priceRationale && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {priceRationale}
                  </p>
                )}
                {errors.pricePerKg && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-destructive">
                    <AlertCircle className="size-3.5" />
                    {errors.pricePerKg}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="batch-min-order"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Minimum Order (kg)
                </label>
                <input
                  id="batch-min-order"
                  type="number"
                  min={1}
                  value={minOrderKg}
                  onChange={(e) => setMinOrderKg(e.target.value)}
                  className={`h-10 w-full rounded-button border bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 ${
                    errors.minOrderKg
                      ? "border-destructive focus:ring-destructive/20"
                      : "border-input focus:border-primary focus:ring-primary/20"
                  }`}
                />
                {errors.minOrderKg && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-destructive">
                    <AlertCircle className="size-3.5" />
                    {errors.minOrderKg}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="batch-delivery"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Flat Delivery Charge (৳ BDT)
                </label>
                <input
                  id="batch-delivery"
                  type="number"
                  min={0}
                  value={deliveryCharge}
                  onChange={(e) => setDeliveryCharge(e.target.value)}
                  className={`h-10 w-full rounded-button border bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 ${
                    errors.deliveryCharge
                      ? "border-destructive focus:ring-destructive/20"
                      : "border-input focus:border-primary focus:ring-primary/20"
                  }`}
                />
                {errors.deliveryCharge && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-destructive">
                    <AlertCircle className="size-3.5" />
                    {errors.deliveryCharge}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-border pt-5">
            <Link href="/dashboard/operator/my-batches">
              <Button type="button" variant="outline" disabled={isSubmitting}>
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="gap-1.5 font-semibold"
            >
              <CheckCircle2 className="size-4" />
              {isSubmitting ? "Creating Batch..." : "Create Batch"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
