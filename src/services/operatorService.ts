import type { Batch, Order } from "@/types";
import { delay, getTodayDateString, nextId, store } from "./store";

export interface OperatorOverview {
  isVerified: boolean;
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
  recentBatches: Batch[];
  latestOrders: Order[];
}

export interface CreateBatchInput {
  cropId: string;
  title: string;
  description: string;
  image?: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
}

export type UpdateBatchInput = Partial<
  Pick<
    Batch,
    | "title"
    | "description"
    | "image"
    | "district"
    | "harvestDate"
    | "totalKg"
    | "pricePerKg"
    | "minOrderKg"
    | "deliveryCharge"
  >
>;

export interface BatchOrdersResult {
  batch: Batch;
  orders: Order[];
  summary: {
    totalOrders: number;
    kgSold: number;
    kgLeft: number;
    revenue: number;
  };
}

export const operatorService = {
  async getOperatorOverview(operatorEmail: string): Promise<OperatorOverview> {
    await delay();

    const operator = store.users.find(
      (u) => u.email === operatorEmail && u.role === "operator"
    );
    if (!operator) {
      throw new Error("Operator account not found.");
    }

    const myBatches = store.batches
      .filter((b) => b.operatorEmail === operatorEmail)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const myOrders = store.orders
      .filter((o) => o.operatorEmail === operatorEmail)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const paidOrders = myOrders.filter((o) => o.paymentStatus === "paid");

    return {
      isVerified: operator.isVerified,
      totalBatches: myBatches.length,
      openBatches: myBatches.filter((b) => b.status === "open").length,
      totalKgSold: paidOrders.reduce((sum, o) => sum + o.quantityKg, 0),
      totalRevenue: paidOrders.reduce((sum, o) => sum + o.totalAmount, 0),
      recentBatches: myBatches.slice(0, 5).map((b) => ({ ...b })),
      latestOrders: myOrders.slice(0, 5).map((o) => ({ ...o })),
    };
  },

  async getMyBatches(operatorEmail: string): Promise<Batch[]> {
    await delay();
    return store.batches
      .filter((b) => b.operatorEmail === operatorEmail)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((b) => ({ ...b }));
  },

  async createBatch(
    operatorEmail: string,
    input: CreateBatchInput
  ): Promise<Batch> {
    await delay();

    const operator = store.users.find(
      (u) => u.email === operatorEmail && u.role === "operator"
    );
    if (!operator || !operator.isVerified) {
      throw new Error(
        "Only verified farmer group operators can create harvest batches."
      );
    }

    const crop = store.crops.find((c) => c._id === input.cropId);
    if (!crop) {
      throw new Error("Selected crop was not found.");
    }
    if (!crop.isActive) {
      throw new Error("Inactive crops cannot be used for new harvest batches.");
    }

    if (
      !input.title.trim() ||
      !input.description.trim() ||
      !input.district.trim() ||
      !input.harvestDate.trim()
    ) {
      throw new Error("Title, description, district, and harvest date are required.");
    }

    if (input.harvestDate < getTodayDateString()) {
      throw new Error("Harvest date must be today or a future date.");
    }

    if (input.totalKg <= 0 || input.pricePerKg <= 0 || input.minOrderKg < 1) {
      throw new Error("Total kg, price per kg, and min order kg must be positive.");
    }

    if (input.minOrderKg > input.totalKg) {
      throw new Error("Minimum order kg cannot exceed total batch kg.");
    }

    if (input.deliveryCharge < 0) {
      throw new Error("Delivery charge cannot be negative.");
    }

    const newBatch: Batch = {
      _id: nextId("batch"),
      cropId: crop._id,
      cropName: crop.name,
      category: crop.category,
      title: input.title.trim(),
      description: input.description.trim(),
      image: input.image?.trim() || crop.image,
      district: input.district.trim(),
      harvestDate: input.harvestDate,
      totalKg: input.totalKg,
      availableKg: input.totalKg,
      pricePerKg: input.pricePerKg,
      minOrderKg: input.minOrderKg,
      deliveryCharge: input.deliveryCharge,
      status: "open",
      operatorName: operator.name,
      operatorEmail: operator.email,
      farmName: operator.farmName || operator.name,
      createdAt: new Date().toISOString(),
    };

    store.batches.unshift(newBatch);
    return { ...newBatch };
  },

  async updateBatch(
    operatorEmail: string,
    batchId: string,
    input: UpdateBatchInput
  ): Promise<Batch> {
    await delay();

    const idx = store.batches.findIndex((b) => b._id === batchId);
    if (idx === -1) {
      throw new Error("Harvest batch not found.");
    }

    const batch = store.batches[idx];
    if (batch.operatorEmail !== operatorEmail) {
      throw new Error("You can only edit your own batches.");
    }

    if (batch.status !== "open") {
      throw new Error("Only open batches can be edited.");
    }

    const soldKg = batch.totalKg - batch.availableKg;
    let nextTotalKg = batch.totalKg;
    let nextAvailableKg = batch.availableKg;

    if (input.totalKg !== undefined) {
      if (input.totalKg < soldKg) {
        throw new Error(
          `Total kg cannot go below ${soldKg} kg already sold.`
        );
      }
      nextTotalKg = input.totalKg;
      nextAvailableKg = input.totalKg - soldKg;
    }

    const nextMinOrderKg = input.minOrderKg ?? batch.minOrderKg;
    if (nextMinOrderKg < 1 || nextMinOrderKg > nextTotalKg) {
      throw new Error(
        "Minimum order kg must be at least 1 and cannot exceed total kg."
      );
    }

    const nextPricePerKg = input.pricePerKg ?? batch.pricePerKg;
    if (nextPricePerKg <= 0) {
      throw new Error("Price per kg must be greater than zero.");
    }

    const nextDeliveryCharge = input.deliveryCharge ?? batch.deliveryCharge;
    if (nextDeliveryCharge < 0) {
      throw new Error("Delivery charge cannot be negative.");
    }

    const updated: Batch = {
      ...batch,
      ...input,
      title: input.title !== undefined ? input.title.trim() : batch.title,
      description:
        input.description !== undefined
          ? input.description.trim()
          : batch.description,
      totalKg: nextTotalKg,
      availableKg: nextAvailableKg,
      minOrderKg: nextMinOrderKg,
      pricePerKg: nextPricePerKg,
      deliveryCharge: nextDeliveryCharge,
    };

    store.batches[idx] = updated;
    return { ...updated };
  },

  async updateBatchStatus(
    operatorEmail: string,
    batchId: string,
    nextStatus: "dispatched" | "delivered" | "cancelled"
  ): Promise<Batch> {
    await delay();

    const idx = store.batches.findIndex((b) => b._id === batchId);
    if (idx === -1) {
      throw new Error("Harvest batch not found.");
    }

    const batch = store.batches[idx];
    if (batch.operatorEmail !== operatorEmail) {
      throw new Error("You can only update your own batches.");
    }

    if (batch.status === "delivered" || batch.status === "cancelled") {
      throw new Error("Delivered and cancelled batches are final.");
    }

    if (nextStatus === "dispatched" && batch.status !== "open") {
      throw new Error("Only open batches can be marked as dispatched.");
    }

    if (nextStatus === "delivered" && batch.status !== "dispatched") {
      throw new Error("Only dispatched batches can be marked as delivered.");
    }

    if (nextStatus === "cancelled" && batch.status !== "open") {
      throw new Error("Only open batches can be cancelled.");
    }

    const updatedBatch: Batch = {
      ...batch,
      status: nextStatus,
    };
    store.batches[idx] = updatedBatch;

    store.orders = store.orders.map((order) => {
      if (order.batchId !== batchId) return order;

      if (nextStatus === "dispatched" && order.status === "confirmed") {
        return { ...order, status: "dispatched" };
      }

      if (
        nextStatus === "delivered" &&
        (order.status === "confirmed" || order.status === "dispatched")
      ) {
        return { ...order, status: "delivered" };
      }

      if (nextStatus === "cancelled") {
        if (order.status === "confirmed") {
          return {
            ...order,
            status: "cancelled",
            paymentStatus: "refund_pending",
          };
        }
        if (order.status === "pending") {
          return {
            ...order,
            status: "cancelled",
          };
        }
      }

      return order;
    });

    return { ...updatedBatch };
  },

  async deleteBatch(
    operatorEmail: string,
    batchId: string
  ): Promise<{ deletedId: string }> {
    await delay();

    const idx = store.batches.findIndex((b) => b._id === batchId);
    if (idx === -1) {
      throw new Error("Harvest batch not found.");
    }

    const batch = store.batches[idx];
    if (batch.operatorEmail !== operatorEmail) {
      throw new Error("You can only delete your own batches.");
    }

    const hasConfirmedOrders = store.orders.some(
      (o) =>
        o.batchId === batchId &&
        (o.status === "confirmed" ||
          o.status === "dispatched" ||
          o.status === "delivered")
    );
    if (hasConfirmedOrders) {
      throw new Error("Cannot delete a batch that has confirmed orders.");
    }

    store.batches.splice(idx, 1);
    return { deletedId: batchId };
  },

  async getBatchOrders(
    operatorEmail: string,
    batchId: string
  ): Promise<BatchOrdersResult> {
    await delay();

    const batch = store.batches.find((b) => b._id === batchId);
    if (!batch) {
      throw new Error("Harvest batch not found.");
    }

    if (batch.operatorEmail !== operatorEmail) {
      throw new Error("You can only view orders for your own batches.");
    }

    const batchOrders = store.orders
      .filter((o) => o.batchId === batchId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((o) => ({ ...o }));

    const paidOrders = batchOrders.filter((o) => o.paymentStatus === "paid");

    return {
      batch: { ...batch },
      orders: batchOrders,
      summary: {
        totalOrders: batchOrders.length,
        kgSold: batch.totalKg - batch.availableKg,
        kgLeft: batch.availableKg,
        revenue: paidOrders.reduce((sum, o) => sum + o.totalAmount, 0),
      },
    };
  },
};
