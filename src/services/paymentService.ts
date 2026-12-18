import type { Order, Payment, PaymentRecordStatus } from "@/types";
import { delay, generateValId, nextId, store } from "./store";

export interface ProcessPaymentInput {
  orderId: string;
  outcome: PaymentRecordStatus;
  cardType?: string;
  buyerEmail?: string;
}

export interface ProcessPaymentResult {
  payment: Payment;
  order: Order;
  soldOutRefund: boolean;
}

export const paymentService = {
  async processPayment(
    input: ProcessPaymentInput
  ): Promise<ProcessPaymentResult> {
    await delay();

    const orderIdx = store.orders.findIndex((o) => o._id === input.orderId);
    if (orderIdx === -1) {
      throw new Error("Order not found.");
    }

    const order = store.orders[orderIdx];

    if (input.buyerEmail && order.buyerEmail !== input.buyerEmail) {
      throw new Error("You can only pay for your own orders.");
    }

    if (order.status !== "pending" || order.paymentStatus !== "unpaid") {
      throw new Error("This order has already been processed.");
    }

    const batchIdx = store.batches.findIndex((b) => b._id === order.batchId);
    if (batchIdx === -1) {
      throw new Error("Associated harvest batch not found.");
    }

    const batch = store.batches[batchIdx];
    const cardType = input.cardType || "bKash";

    if (input.outcome === "VALID") {
      const soldOut =
        batch.status !== "open" || batch.availableKg < order.quantityKg;

      const payment: Payment = {
        _id: nextId("pay"),
        orderId: order._id,
        batchId: order.batchId,
        tranId: order.tranId,
        valId: generateValId(),
        amount: order.totalAmount,
        currency: "BDT",
        status: "VALID",
        cardType,
        buyerEmail: order.buyerEmail,
        operatorEmail: order.operatorEmail,
        cropName: order.cropName,
        createdAt: new Date().toISOString(),
      };
      store.payments.unshift(payment);

      if (soldOut) {
        const updatedOrder: Order = {
          ...order,
          status: "cancelled",
          paymentStatus: "refund_pending",
        };
        store.orders[orderIdx] = updatedOrder;
        return {
          payment: { ...payment },
          order: { ...updatedOrder },
          soldOutRefund: true,
        };
      }

      store.batches[batchIdx] = {
        ...batch,
        availableKg: batch.availableKg - order.quantityKg,
      };

      const updatedOrder: Order = {
        ...order,
        status: "confirmed",
        paymentStatus: "paid",
      };
      store.orders[orderIdx] = updatedOrder;

      return {
        payment: { ...payment },
        order: { ...updatedOrder },
        soldOutRefund: false,
      };
    }

    const payment: Payment = {
      _id: nextId("pay"),
      orderId: order._id,
      batchId: order.batchId,
      tranId: order.tranId,
      valId: "",
      amount: order.totalAmount,
      currency: "BDT",
      status: input.outcome,
      cardType,
      buyerEmail: order.buyerEmail,
      operatorEmail: order.operatorEmail,
      cropName: order.cropName,
      createdAt: new Date().toISOString(),
    };
    store.payments.unshift(payment);

    const updatedOrder: Order = {
      ...order,
      status: input.outcome === "FAILED" ? "failed" : "cancelled",
      paymentStatus: "unpaid",
    };
    store.orders[orderIdx] = updatedOrder;

    return {
      payment: { ...payment },
      order: { ...updatedOrder },
      soldOutRefund: false,
    };
  },

  async getMyPayments(buyerEmail: string): Promise<Payment[]> {
    await delay();
    return store.payments
      .filter((p) => p.buyerEmail === buyerEmail)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((p) => ({ ...p }));
  },

  async getPaymentByTranId(
    tranId: string,
    buyerEmail?: string
  ): Promise<{ payment: Payment | null; order: Order }> {
    await delay();
    const order = store.orders.find((o) => o.tranId === tranId);
    if (!order) {
      throw new Error("Transaction not found.");
    }
    if (buyerEmail && order.buyerEmail !== buyerEmail) {
      throw new Error("You are not authorized to view this transaction.");
    }
    const payment = store.payments.find((p) => p.tranId === tranId) ?? null;
    return {
      payment: payment ? { ...payment } : null,
      order: { ...order },
    };
  },
};
