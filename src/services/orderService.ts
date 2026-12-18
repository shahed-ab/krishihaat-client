import type { Order, OrderStatus } from "@/types";
import { delay, generateTranId, getTodayDateString, nextId, store } from "./store";

export interface CreateOrderInput {
  batchId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
}

export interface UserOverview {
  totalOrders: number;
  activeOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
  recentOrders: Order[];
}

export const orderService = {
  async createOrder(input: CreateOrderInput): Promise<Order> {
    await delay();

    const buyer = store.users.find((u) => u.email === input.buyerEmail);
    if (buyer && buyer.role !== "user") {
      throw new Error("Only buyers can place orders.");
    }

    const batch = store.batches.find((b) => b._id === input.batchId);
    if (!batch) {
      throw new Error("Harvest batch not found.");
    }

    if (batch.status !== "open") {
      throw new Error("This batch is not open for pre-orders.");
    }

    if (batch.harvestDate < getTodayDateString()) {
      throw new Error("The harvest date for this batch has already passed.");
    }

    if (batch.availableKg <= 0) {
      throw new Error("This batch is sold out.");
    }

    if (!Number.isInteger(input.quantityKg) || input.quantityKg <= 0) {
      throw new Error("Quantity must be a whole number in kg.");
    }

    if (input.quantityKg < batch.minOrderKg) {
      throw new Error(
        `Minimum order quantity is ${batch.minOrderKg} kg for this batch.`
      );
    }

    if (input.quantityKg > batch.availableKg) {
      throw new Error(
        `Only ${batch.availableKg} kg available in this batch.`
      );
    }

    if (
      !input.buyerPhone.trim() ||
      !input.deliveryAddress.trim() ||
      !input.deliveryDistrict.trim()
    ) {
      throw new Error(
        "Phone number, delivery district, and delivery address are required."
      );
    }

    const totalAmount =
      input.quantityKg * batch.pricePerKg + batch.deliveryCharge;

    const newOrder: Order = {
      _id: nextId("order"),
      batchId: batch._id,
      batchTitle: batch.title,
      cropName: batch.cropName,
      image: batch.image,
      harvestDate: batch.harvestDate,
      operatorEmail: batch.operatorEmail,
      farmName: batch.farmName,
      buyerName: input.buyerName.trim(),
      buyerEmail: input.buyerEmail.trim(),
      buyerPhone: input.buyerPhone.trim(),
      deliveryAddress: input.deliveryAddress.trim(),
      deliveryDistrict: input.deliveryDistrict.trim(),
      quantityKg: input.quantityKg,
      pricePerKg: batch.pricePerKg,
      deliveryCharge: batch.deliveryCharge,
      totalAmount,
      status: "pending",
      paymentStatus: "unpaid",
      tranId: generateTranId(),
      createdAt: new Date().toISOString(),
    };

    store.orders.unshift(newOrder);
    return { ...newOrder };
  },

  async getOrderById(id: string): Promise<Order> {
    await delay();
    const order = store.orders.find((o) => o._id === id);
    if (!order) {
      throw new Error("Order not found.");
    }
    return { ...order };
  },

  async getOrderByTranId(tranId: string): Promise<Order> {
    await delay();
    const order = store.orders.find((o) => o.tranId === tranId);
    if (!order) {
      throw new Error("Order not found.");
    }
    return { ...order };
  },

  async getMyOrders(
    buyerEmail: string,
    status: OrderStatus | "all" = "all"
  ): Promise<Order[]> {
    await delay();
    let list = store.orders.filter((o) => o.buyerEmail === buyerEmail);
    if (status && status !== "all") {
      list = list.filter((o) => o.status === status);
    }
    return [...list]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((o) => ({ ...o }));
  },

  async getUserOverview(buyerEmail: string): Promise<UserOverview> {
    await delay();
    const myOrders = store.orders
      .filter((o) => o.buyerEmail === buyerEmail)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const paidOrders = myOrders.filter((o) => o.paymentStatus === "paid");

    return {
      totalOrders: myOrders.length,
      activeOrders: myOrders.filter(
        (o) => o.status === "confirmed" || o.status === "dispatched"
      ).length,
      totalKgPurchased: paidOrders.reduce((sum, o) => sum + o.quantityKg, 0),
      totalSpent: paidOrders.reduce((sum, o) => sum + o.totalAmount, 0),
      recentOrders: myOrders.slice(0, 5).map((o) => ({ ...o })),
    };
  },
};
