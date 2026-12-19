import { apiClient } from "@/lib/apiClient";
import type { Order, OrderStatus } from "@/types";

export interface CreateOrderInput {
  batchId: string;
  buyerName: string;
  buyerEmail?: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
}

export interface CreateOrderResult {
  orderId: string;
  tranId: string;
  gatewayUrl: string;
}

export interface UserOverview {
  totalOrders: number;
  activeOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
  recentOrders: Order[];
}

export const orderService = {
  async createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
    return apiClient<CreateOrderResult>("/api/orders", {
      method: "POST",
      body: {
        batchId: input.batchId,
        buyerName: input.buyerName,
        buyerPhone: input.buyerPhone,
        deliveryAddress: input.deliveryAddress,
        deliveryDistrict: input.deliveryDistrict,
        quantityKg: input.quantityKg,
      },
    });
  },

  async getOrderByTranId(tranId: string): Promise<Order> {
    return apiClient<Order>(
      `/api/orders/by-tran/${encodeURIComponent(tranId)}`
    );
  },

  async getMyOrders(
    _buyerEmail?: string,
    status: OrderStatus | "all" = "all"
  ): Promise<Order[]> {
    void _buyerEmail;
    const query =
      status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
    return apiClient<Order[]>(`/api/orders/my${query}`);
  },

  async getUserOverview(_buyerEmail?: string): Promise<UserOverview> {
    void _buyerEmail;
    const myOrders = await orderService.getMyOrders();
    const paidOrders = myOrders.filter((o) => o.paymentStatus === "paid");

    return {
      totalOrders: myOrders.length,
      activeOrders: myOrders.filter(
        (o) => o.status === "confirmed" || o.status === "dispatched"
      ).length,
      totalKgPurchased: paidOrders.reduce((sum, o) => sum + o.quantityKg, 0),
      totalSpent: paidOrders.reduce((sum, o) => sum + o.totalAmount, 0),
      recentOrders: myOrders.slice(0, 5),
    };
  },
};
