import type { Crop, CropCategory } from "@/types";
import { delay, nextId, store } from "./store";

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
    await delay();
    const list = options?.activeOnly
      ? store.crops.filter((c) => c.isActive)
      : store.crops;
    return [...list]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((c) => ({ ...c }));
  },

  async getCropById(id: string): Promise<Crop> {
    await delay();
    const crop = store.crops.find((c) => c._id === id);
    if (!crop) {
      throw new Error("Crop not found.");
    }
    return { ...crop };
  },

  async createCrop(input: CreateCropInput): Promise<Crop> {
    await delay();

    if (!input.name.trim() || !input.season.trim() || !input.description.trim()) {
      throw new Error("Crop name, season, and description are required.");
    }

    const exists = store.crops.some(
      (c) => c.name.toLowerCase() === input.name.trim().toLowerCase()
    );
    if (exists) {
      throw new Error("A crop with this name already exists.");
    }

    const newCrop: Crop = {
      _id: nextId("crop"),
      name: input.name.trim(),
      category: input.category,
      image:
        input.image.trim() ||
        "https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=800&q=80",
      season: input.season.trim(),
      description: input.description.trim(),
      isActive: input.isActive ?? true,
      createdAt: new Date().toISOString(),
    };

    store.crops.unshift(newCrop);
    return { ...newCrop };
  },

  async updateCrop(id: string, input: UpdateCropInput): Promise<Crop> {
    await delay();
    const idx = store.crops.findIndex((c) => c._id === id);
    if (idx === -1) {
      throw new Error("Crop not found.");
    }

    if (input.name !== undefined) {
      const trimmed = input.name.trim();
      if (!trimmed) {
        throw new Error("Crop name cannot be empty.");
      }
      const duplicate = store.crops.some(
        (c) => c._id !== id && c.name.toLowerCase() === trimmed.toLowerCase()
      );
      if (duplicate) {
        throw new Error("A crop with this name already exists.");
      }
    }

    const updated: Crop = {
      ...store.crops[idx],
      ...input,
      name: input.name !== undefined ? input.name.trim() : store.crops[idx].name,
      season:
        input.season !== undefined ? input.season.trim() : store.crops[idx].season,
      description:
        input.description !== undefined
          ? input.description.trim()
          : store.crops[idx].description,
    };

    store.crops[idx] = updated;
    return { ...updated };
  },

  async toggleCropActive(id: string): Promise<Crop> {
    await delay();
    const idx = store.crops.findIndex((c) => c._id === id);
    if (idx === -1) {
      throw new Error("Crop not found.");
    }
    const updated: Crop = {
      ...store.crops[idx],
      isActive: !store.crops[idx].isActive,
    };
    store.crops[idx] = updated;
    return { ...updated };
  },

  async deleteCrop(id: string): Promise<{ deletedId: string }> {
    await delay();
    const idx = store.crops.findIndex((c) => c._id === id);
    if (idx === -1) {
      throw new Error("Crop not found.");
    }

    const usedInBatch = store.batches.some((b) => b.cropId === id);
    if (usedInBatch) {
      throw new Error(
        "This crop is used by existing harvest batches and cannot be deleted. Deactivate it instead."
      );
    }

    store.crops.splice(idx, 1);
    return { deletedId: id };
  },
};
