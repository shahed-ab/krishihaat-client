import { apiClient } from "@/lib/apiClient";
import type { Batch, Order } from "@/types";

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
  async getOperatorOverview(_operatorEmail?: string): Promise<OperatorOverview> {
    void _operatorEmail;
    return apiClient<OperatorOverview>("/api/operator/stats");
  },

  async getMyBatches(_operatorEmail?: string): Promise<Batch[]> {
    void _operatorEmail;
    return apiClient<Batch[]>("/api/operator/batches");
  },

  async createBatch(
    _operatorEmail: string,
    input: CreateBatchInput
  ): Promise<Batch> {
    void _operatorEmail;
    return apiClient<Batch>("/api/batches", {
      method: "POST",
      body: input,
    });
  },

  async updateBatch(
    _operatorEmail: string,
    batchId: string,
    input: UpdateBatchInput
  ): Promise<Batch> {
    void _operatorEmail;
    return apiClient<Batch>(`/api/batches/${encodeURIComponent(batchId)}`, {
      method: "PATCH",
      body: input,
    });
  },

  async updateBatchStatus(
    _operatorEmail: string,
    batchId: string,
    nextStatus: "dispatched" | "delivered" | "cancelled"
  ): Promise<Batch> {
    void _operatorEmail;
    return apiClient<Batch>(
      `/api/batches/${encodeURIComponent(batchId)}/status`,
      {
        method: "PATCH",
        body: { status: nextStatus },
      }
    );
  },

  async deleteBatch(
    _operatorEmail: string,
    batchId: string
  ): Promise<{ deletedId: string }> {
    void _operatorEmail;
    return apiClient<{ deletedId: string }>(
      `/api/batches/${encodeURIComponent(batchId)}`,
      {
        method: "DELETE",
      }
    );
  },

  async getBatchOrders(
    _operatorEmail: string,
    batchId: string
  ): Promise<BatchOrdersResult> {
    void _operatorEmail;
    return apiClient<BatchOrdersResult>(
      `/api/batches/${encodeURIComponent(batchId)}/orders`
    );
  },
};
