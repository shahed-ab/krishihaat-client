import type {
  Batch,
  BatchStatus,
  CropCategory,
  Payment,
  PaymentRecordStatus,
  User,
  UserRole,
} from "@/types";
import { delay, store } from "./store";

const CATEGORIES: CropCategory[] = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
];

export interface RevenueByCategoryItem {
  category: CropCategory;
  revenue: number;
}

export interface AdminOverview {
  totalUsers: number;
  totalOperators: number;
  pendingOperators: number;
  totalBatches: number;
  totalRevenue: number;
  revenueByCategory: RevenueByCategoryItem[];
}

export interface TransactionsResult {
  transactions: Payment[];
  totalValidRevenue: number;
}

export const adminService = {
  async getAdminOverview(): Promise<AdminOverview> {
    await delay();

    const operators = store.users.filter((u) => u.role === "operator");
    const validPayments = store.payments.filter((p) => p.status === "VALID");
    const batchMap = new Map(store.batches.map((b) => [b._id, b]));

    const categoryTotals = new Map<CropCategory, number>(
      CATEGORIES.map((cat) => [cat, 0])
    );

    for (const payment of validPayments) {
      const batch = batchMap.get(payment.batchId);
      if (batch) {
        categoryTotals.set(
          batch.category,
          (categoryTotals.get(batch.category) ?? 0) + payment.amount
        );
      }
    }

    return {
      totalUsers: store.users.filter((u) => u.role === "user").length,
      totalOperators: operators.length,
      pendingOperators: operators.filter((u) => !u.isVerified).length,
      totalBatches: store.batches.length,
      totalRevenue: validPayments.reduce((sum, p) => sum + p.amount, 0),
      revenueByCategory: CATEGORIES.map((category) => ({
        category,
        revenue: categoryTotals.get(category) ?? 0,
      })),
    };
  },

  async getUsers(roleFilter: UserRole | "all" = "all"): Promise<User[]> {
    await delay();
    const list =
      roleFilter && roleFilter !== "all"
        ? store.users.filter((u) => u.role === roleFilter)
        : store.users;
    return [...list]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((u) => ({ ...u }));
  },

  async toggleVerifyOperator(userId: string): Promise<User> {
    await delay();
    const idx = store.users.findIndex((u) => u._id === userId);
    if (idx === -1) {
      throw new Error("User not found.");
    }

    const user = store.users[idx];
    if (user.role !== "operator") {
      throw new Error("Only operator accounts can be verified or unverified.");
    }

    const updated: User = {
      ...user,
      isVerified: !user.isVerified,
    };
    store.users[idx] = updated;
    return { ...updated };
  },

  async getAllBatches(statusFilter: BatchStatus | "all" = "all"): Promise<Batch[]> {
    await delay();
    const list =
      statusFilter && statusFilter !== "all"
        ? store.batches.filter((b) => b.status === statusFilter)
        : store.batches;
    return [...list]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((b) => ({ ...b }));
  },

  async getTransactions(
    statusFilter: PaymentRecordStatus | "all" = "all"
  ): Promise<TransactionsResult> {
    await delay();
    const totalValidRevenue = store.payments
      .filter((p) => p.status === "VALID")
      .reduce((sum, p) => sum + p.amount, 0);

    const list =
      statusFilter && statusFilter !== "all"
        ? store.payments.filter((p) => p.status === statusFilter)
        : store.payments;

    return {
      transactions: [...list]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((p) => ({ ...p })),
      totalValidRevenue,
    };
  },
};
