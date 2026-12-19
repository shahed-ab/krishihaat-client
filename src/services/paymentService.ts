import { apiClient } from "@/lib/apiClient";
import type { Order, Payment } from "@/types";
import { orderService } from "./orderService";

export const paymentService = {
  async getMyPayments(_buyerEmail?: string): Promise<Payment[]> {
    void _buyerEmail;
    return apiClient<Payment[]>("/api/payments/my");
  },

  async getPaymentByTranId(
    tranId: string,
    _buyerEmail?: string
  ): Promise<{ payment: Payment | null; order: Order }> {
    void _buyerEmail;
    const [order, payments] = await Promise.all([
      orderService.getOrderByTranId(tranId),
      paymentService.getMyPayments().catch(() => [] as Payment[]),
    ]);
    const payment = payments.find((p) => p.tranId === tranId) ?? null;
    return { payment, order };
  },
};
