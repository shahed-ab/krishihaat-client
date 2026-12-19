import { apiClient } from "@/lib/apiClient";
import type { Crop, CropCategory } from "@/types";

export interface CreateCropInput {
  name: string;
  category: CropCategory;
  image: string;
  season: string;
  description: string;
  isActive?: boolean;
}

export type UpdateCropInput = Partial<CreateCropInput>;

export const cropService = {
  async getCrops(options?: { activeOnly?: boolean }): Promise<Crop[]> {
    const query = options?.activeOnly ? "?active=true" : "";
    return apiClient<Crop[]>(`/api/crops${query}`, { auth: false });
  },

  async getCropById(id: string): Promise<Crop> {
    const crops = await cropService.getCrops();
    const crop = crops.find((c) => c._id === id);
    if (!crop) {
      throw new Error("Crop not found.");
    }
    return crop;
  },

  async createCrop(input: CreateCropInput): Promise<Crop> {
    return apiClient<Crop>("/api/crops", {
      method: "POST",
      body: input,
    });
  },

  async updateCrop(id: string, input: UpdateCropInput): Promise<Crop> {
    return apiClient<Crop>(`/api/crops/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: input,
    });
  },

  async toggleCropActive(id: string): Promise<Crop> {
    const current = await cropService.getCropById(id);
    return cropService.updateCrop(id, { isActive: !current.isActive });
  },

  async deleteCrop(id: string): Promise<{ deletedId: string }> {
    return apiClient<{ deletedId: string }>(
      `/api/crops/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      }
    );
  },
};
