"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { batchService, orderService } from "@/services";
import type { Batch, User } from "@/types";

interface PreOrderModalProps {
  batch: Batch;
  user: User;
  open: boolean;
  onClose: () => void;
}

interface FormErrors {
  phone?: string;
  district?: string;
  address?: string;
  quantity?: string;
}

export function PreOrderModal({
  batch,
  user,
  open,
  onClose,
}: PreOrderModalProps) {
  const router = useRouter();

  const [districts, setDistricts] = useState<string[]>([]);
  const [phone, setPhone] = useState(user.phone || "");
  const [district, setDistrict] = useState(user.district || "");
  const [address, setAddress] = useState(user.address || "");
  const [quantity, setQuantity] = useState<string>(String(batch.minOrderKg));
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPhone(user.phone || "");
    setDistrict(user.district || "");
    setAddress(user.address || "");
    setQuantity(String(batch.minOrderKg));
    setErrors({});

    let active = true;
    batchService.getDistricts().then((list) => {
      if (active) setDistricts(list);
    });

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      active = false;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, user, batch.minOrderKg, onClose]);

  if (!open) return null;

  const parsedQty = Number(quantity);
  const validPreviewQty =
    Number.isInteger(parsedQty) && parsedQty > 0 ? parsedQty : 0;
  const liveTotal =
    validPreviewQty * batch.pricePerKg + batch.deliveryCharge;

  function validate(): boolean {
    const nextErrors: FormErrors = {};
    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();

    if (!trimmedPhone) {
      nextErrors.phone = "Phone number is required.";
    } else if (trimmedPhone.length < 8) {
      nextErrors.phone = "Enter a valid phone number.";
    }

    if (!district.trim()) {
      nextErrors.district = "Please select a delivery district.";
    }

    if (!trimmedAddress) {
      nextErrors.address = "Delivery address is required.";
    }

    const qty = Number(quantity);
    if (!quantity.trim() || Number.isNaN(qty) || !Number.isInteger(qty)) {
      nextErrors.quantity = "Quantity must be a whole number in kg.";
    } else if (qty < batch.minOrderKg) {
      nextErrors.quantity = `Minimum order is ${batch.minOrderKg} kg.`;
    } else if (qty > batch.availableKg) {
      nextErrors.quantity = `Only ${batch.availableKg} kg available.`;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const order = await orderService.createOrder({
        batchId: batch._id,
        buyerName: user.name,
        buyerEmail: user.email,
        buyerPhone: phone.trim(),
        deliveryAddress: address.trim(),
        deliveryDistrict: district.trim(),
        quantityKg: Number(quantity),
      });
      toast.success("Pre-order created! Redirecting to payment gateway...");
      onClose();
      router.push(`/payment/gateway?orderId=${encodeURIComponent(order._id)}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create pre-order."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preorder-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-card border border-border bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
          <div>
            <h2
              id="preorder-modal-title"
              className="font-heading text-2xl font-bold text-foreground"
            >
              Pre-Order Harvest Batch
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {batch.title} · {batch.cropName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-button border border-border p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="preorder-name"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Name
              </label>
              <input
                id="preorder-name"
                type="text"
                readOnly
                value={user.name}
                className="h-10 w-full cursor-not-allowed rounded-button border border-border bg-background px-3 text-sm text-muted-foreground focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="preorder-email"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Email
              </label>
              <input
                id="preorder-email"
                type="email"
                readOnly
                value={user.email}
                className="h-10 w-full cursor-not-allowed rounded-button border border-border bg-background px-3 text-sm text-muted-foreground focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="preorder-phone"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Phone
              </label>
              <input
                id="preorder-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1712-345678"
                className="h-10 w-full rounded-button border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-destructive">{errors.phone}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="preorder-district"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Delivery District
              </label>
              <select
                id="preorder-district"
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
                <p className="mt-1 text-xs text-destructive">
                  {errors.district}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="preorder-address"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Delivery Address
            </label>
            <textarea
              id="preorder-address"
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House, road, area, postal code"
              className="w-full rounded-button border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {errors.address && (
              <p className="mt-1 text-xs text-destructive">{errors.address}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="preorder-quantity"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Quantity (kg)
            </label>
            <input
              id="preorder-quantity"
              type="number"
              min={batch.minOrderKg}
              max={batch.availableKg}
              step={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="h-10 w-full rounded-button border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Minimum order: {batch.minOrderKg} kg · Available:{" "}
              {batch.availableKg.toLocaleString()} kg
            </p>
            {errors.quantity && (
              <p className="mt-1 text-xs text-destructive">{errors.quantity}</p>
            )}
          </div>

          <div className="rounded-button bg-primary/10 px-4 py-3 text-sm font-semibold text-primary">
            {validPreviewQty} kg × {formatCurrency(batch.pricePerKg)} +{" "}
            {formatCurrency(batch.deliveryCharge)} delivery ={" "}
            {formatCurrency(liveTotal)} total
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-10"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 font-semibold"
            >
              {isSubmitting ? "Creating..." : "Proceed to Payment"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
