import type { Batch, CropCategory } from "@/types";
import { delay, store } from "./store";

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

const CATEGORY_PRICE_GUIDE: Record<CropCategory, [number, number]> = {
  Fruit: [90, 160],
  Vegetable: [45, 80],
  "Rice & Grain": [100, 140],
  Fish: [1100, 1400],
  "Honey & Dairy": [750, 950],
  Spice: [280, 380],
};

export const aiService = {
  async askAssistant(message: string): Promise<AiAssistantReply> {
    await delay(500);

    const normalized = message.trim().toLowerCase();
    if (!normalized) {
      throw new Error("Please enter a question for the AI Harvest Assistant.");
    }

    if (normalized.includes("error") || normalized.includes("fail")) {
      throw new Error(
        "AI Harvest Assistant is temporarily unavailable. Please try again in a moment."
      );
    }

    const openBatches = store.batches.filter(
      (b) => b.status === "open" && b.availableKg > 0
    );

    const matched = openBatches.filter(
      (b) =>
        normalized.includes(b.cropName.toLowerCase().split(" ")[0]) ||
        normalized.includes(b.category.toLowerCase()) ||
        normalized.includes(b.district.toLowerCase())
    );

    const recommendedBatches = (matched.length > 0 ? matched : openBatches)
      .slice(0, 3)
      .map((b) => ({ ...b }));

    let reply =
      "Here are fresh upcoming harvests from verified Bangladeshi farmer groups you can pre-order right now.";

    if (normalized.includes("mango") || normalized.includes("fruit")) {
      reply =
        "For seasonal fruits, our Charghat Himsagar Mango and Madhupur Giant Kew Pineapple batches are open for pre-order with direct farm sorting.";
    } else if (normalized.includes("rice") || normalized.includes("grain")) {
      reply =
        "Dinajpur Kataribhog Rice from the new Aman harvest is available in 10kg minimum pre-order lots, lightly milled for full aroma.";
    } else if (normalized.includes("honey") || normalized.includes("turmeric")) {
      reply =
        "Sundarbans Wildflower Honey and Khagrachhari Pahari Turmeric are harvested sustainably this winter and sealed directly at source.";
    } else if (normalized.includes("fish") || normalized.includes("hilsa")) {
      reply =
        "Chandpur River Hilsa batches are landed from morning boats and shipped in insulated gel-ice boxes to preserve freshness.";
    } else if (
      normalized.includes("tomato") ||
      normalized.includes("potato") ||
      normalized.includes("vegetable")
    ) {
      reply =
        "Winter vegetables like Bogura Heirloom Tomatoes and Munshiganj Diamond Potatoes are harvested at dawn and delivered straight from local farms.";
    }

    return { reply, recommendedBatches };
  },

  async generateBatchDescription(input: {
    cropName: string;
    district: string;
    harvestDate?: string;
  }): Promise<string> {
    await delay();
    if (!input.cropName.trim()) {
      throw new Error("Select a crop before generating a description.");
    }
    const districtPart = input.district.trim()
      ? `in ${input.district.trim()}`
      : "by our local farmer group";
    const datePart = input.harvestDate
      ? ` Scheduled for harvest on ${input.harvestDate}.`
      : "";
    return `Freshly harvested ${input.cropName.trim()} grown ${districtPart}, hand-sorted at the farm gate and packed cleanly for direct home delivery without middlemen.${datePart}`;
  },

  async suggestBatchPrice(input: {
    cropName: string;
    category?: CropCategory;
    district?: string;
  }): Promise<SuggestPriceResult> {
    await delay();
    if (!input.cropName.trim()) {
      throw new Error("Select a crop before requesting a price suggestion.");
    }
    const [minPrice, maxPrice] = input.category
      ? CATEGORY_PRICE_GUIDE[input.category]
      : [80, 150];
    const suggestedPricePerKg = Math.round((minPrice + maxPrice) / 2);
    return {
      suggestedPricePerKg,
      minPrice,
      maxPrice,
      rationale: `Based on recent December farm-gate pre-orders for ${input.cropName.trim()}, ৳${minPrice}–৳${maxPrice}/kg gives farmers a fair margin while staying competitive.`,
    };
  },

  async getBatchTipsAndRecipe(batchId: string): Promise<BatchTipsResult> {
    await delay();
    const batch = store.batches.find((b) => b._id === batchId);
    if (!batch) {
      throw new Error("Harvest batch not found.");
    }

    if (batch.category === "Fish") {
      return {
        storageTips: [
          "Keep chilled at 0–4°C and cook within 24 hours of arrival, or freeze airtight.",
          "Pat dry with kitchen paper before wrapping in freezer-safe bags.",
        ],
        recipeTitle: `Shorshe ${batch.cropName}`,
        recipeSteps: [
          "Marinate cleaned fish steaks with turmeric and salt for 15 minutes.",
          "Blend yellow and black mustard seeds with green chilies and a pinch of salt.",
          "Simmer gently in mustard oil and mustard paste for 8–10 minutes until aromatic.",
        ],
      };
    }

    if (batch.category === "Rice & Grain") {
      return {
        storageTips: [
          "Store in an airtight food-grade container in a cool, dry pantry.",
          "Add 2–3 dried bay leaves to naturally keep moisture and weevils away.",
        ],
        recipeTitle: `Fragrant ${batch.cropName} Polao`,
        recipeSteps: [
          "Wash rice gently and soak for 20 minutes, then drain thoroughly.",
          "Sauté whole cardamom, cinnamon, and bay leaf in ghee with sliced onions.",
          "Toast rice for 2 minutes, add 1.75x boiling water, cover, and steam on low heat.",
        ],
      };
    }

    if (batch.category === "Honey & Dairy" || batch.category === "Spice") {
      return {
        storageTips: [
          "Keep sealed in a dry glass jar away from direct sunlight.",
          "Always use a clean, dry spoon to preserve natural aroma and shelf life.",
        ],
        recipeTitle: `Warm Spiced ${batch.cropName} Infusion`,
        recipeSteps: [
          "Simmer a cup of water with crushed ginger or cardamom for 3 minutes.",
          "Cool slightly to warm drinking temperature before stirring in your harvest portion.",
          "Serve fresh in the morning or after dinner.",
        ],
      };
    }

    return {
      storageTips: [
        "Keep in a ventilated basket at room temperature until fully ripe, then refrigerate.",
        "Avoid washing produce until right before cooking or eating.",
      ],
      recipeTitle: `Fresh Farm ${batch.cropName} Bhorta / Salad`,
      recipeSteps: [
        `Wash and prepare fresh ${batch.cropName} right after delivery.`,
        "Toss with cold-pressed mustard oil, finely chopped shallots, coriander, and green chili.",
        "Serve immediately alongside steamed rice or warm flatbread.",
      ],
    };
  },
};
