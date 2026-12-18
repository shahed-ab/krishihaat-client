import { DISTRICTS } from "@/mock";
import type { Batch } from "@/types";
import { delay, store } from "./store";

export interface GetBatchesParams {
  search?: string;
  category?: string;
  district?: string;
  sort?: "price-asc" | "price-desc" | "harvest-asc" | string;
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
    await delay();

    const {
      search = "",
      category = "",
      district = "",
      sort = "",
      page = 1,
      limit = 9,
    } = params;

    const query = search.trim().toLowerCase();

    let filtered = store.batches.filter((batch) => batch.status === "open");

    if (query) {
      filtered = filtered.filter(
        (batch) =>
          batch.title.toLowerCase().includes(query) ||
          batch.cropName.toLowerCase().includes(query)
      );
    }

    if (category && category !== "all") {
      filtered = filtered.filter((batch) => batch.category === category);
    }

    if (district && district !== "all") {
      filtered = filtered.filter((batch) => batch.district === district);
    }

    const sorted = [...filtered];
    if (sort === "price-asc") {
      sorted.sort((a, b) => a.pricePerKg - b.pricePerKg);
    } else if (sort === "price-desc") {
      sorted.sort((a, b) => b.pricePerKg - a.pricePerKg);
    } else if (sort === "harvest-asc") {
      sorted.sort((a, b) => a.harvestDate.localeCompare(b.harvestDate));
    } else {
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    const safeLimit = Math.max(1, limit);
    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / safeLimit));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * safeLimit;
    const paginated = sorted.slice(start, start + safeLimit);

    return {
      batches: paginated.map((b) => ({ ...b })),
      total,
      page: safePage,
      totalPages,
    };
  },

  async getFeaturedBatches(limit = 6): Promise<Batch[]> {
    await delay();
    return store.batches
      .filter((b) => b.status === "open" && b.availableKg > 0)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit)
      .map((b) => ({ ...b }));
  },

  async getBatchById(id: string): Promise<Batch> {
    await delay();
    const batch = store.batches.find((b) => b._id === id);
    if (!batch) {
      throw new Error("Harvest batch not found.");
    }
    return { ...batch };
  },

  async getDistricts(): Promise<string[]> {
    await delay();
    return [...DISTRICTS];
  },
};
