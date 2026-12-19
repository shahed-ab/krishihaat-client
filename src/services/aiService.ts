import { apiClient } from "@/lib/apiClient";
import type { Batch, CropCategory } from "@/types";

export interface AiAssistantReply {
  reply: string;
  recommendedBatches: Batch[];
}

export interface SuggestPriceResult {
  suggestedPricePerKg: number;
  minPrice: number;
  maxPrice: number;
  rationale: string;
}

export interface BatchTipsResult {
  storageTips: string[];
  recipeTitle: string;
  recipeSteps: string[];
}

export const aiService = {
  async askAssistant(message: string): Promise<AiAssistantReply> {
    const res = await apiClient<{ reply: string; batches: Batch[] }>(
      "/api/ai/chat",
      {
        method: "POST",
        body: { message },
      }
    );
    return {
      reply: res.reply,
      recommendedBatches: Array.isArray(res.batches) ? res.batches : [],
    };
  },

  async generateBatchDescription(input: {
    cropName: string;
    district: string;
    harvestDate?: string;
    keywords?: string;
  }): Promise<string> {
    const res = await apiClient<{ description: string }>("/api/ai/describe", {
      method: "POST",
      body: input,
    });
    return res.description;
  },

  async suggestBatchPrice(input: {
    cropName: string;
    category?: CropCategory;
    district?: string;
    season?: string;
  }): Promise<SuggestPriceResult> {
    return apiClient<SuggestPriceResult>("/api/ai/price", {
      method: "POST",
      body: input,
    });
  },

  async getBatchTipsAndRecipe(batchId: string): Promise<BatchTipsResult> {
    return apiClient<BatchTipsResult>("/api/ai/tips", {
      method: "POST",
      body: { batchId },
    });
  },
};
