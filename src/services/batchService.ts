import { apiClient } from "@/lib/apiClient";
import { DISTRICTS } from "@/mock";
import type { Batch } from "@/types";
import { delay } from "./store";

export interface GetBatchesParams {
  search?: string;
  category?: string;
  district?: string;
  sort?: "price-asc" | "price-desc" | "harvest-asc" | "latest" | string;
  inStock?: boolean;
  page?: number;
  limit?: number;
}

export interface GetBatchesResult {
  batches: Batch[];
  total: number;
  page: number;
  totalPages: number;
}

export const batchService = {
  async getBatches(params: GetBatchesParams = {}): Promise<GetBatchesResult> {
    const query = new URLSearchParams();

    if (params.search?.trim()) query.set("search", params.search.trim());
    if (params.category && params.category !== "all") {
      query.set("category", params.category);
    }
    if (params.district && params.district !== "all") {
      query.set("district", params.district);
    }
    if (params.sort) query.set("sort", params.sort);
    if (params.inStock) query.set("inStock", "true");
    if (params.page !== undefined) query.set("page", String(Math.max(1, params.page)));
    if (params.limit !== undefined) query.set("limit", String(Math.max(1, params.limit)));

    const qs = query.toString();
    return apiClient<GetBatchesResult>(`/api/batches${qs ? `?${qs}` : ""}`, {
      auth: false,
    });
  },

  async getFeaturedBatches(limit = 6): Promise<Batch[]> {
    const res = await batchService.getBatches({
      inStock: true,
      sort: "latest",
      page: 1,
      limit,
    });
    return res.batches;
  },

  async getBatchById(id: string): Promise<Batch> {
    return apiClient<Batch>(`/api/batches/${encodeURIComponent(id)}`, {
      auth: false,
    });
  },

  async getDistricts(): Promise<string[]> {
    await delay(0);
    return [...DISTRICTS];
  },
};
