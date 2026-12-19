import { apiClient } from "@/lib/apiClient";
import type {
  Batch,
  BatchStatus,
  CropCategory,
  Payment,
  PaymentRecordStatus,
  User,
  UserRole,
} from "@/types";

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
    return apiClient<AdminOverview>("/api/admin/stats");
  },

  async getUsers(roleFilter: UserRole | "all" = "all"): Promise<User[]> {
    const query =
      roleFilter && roleFilter !== "all"
        ? `?role=${encodeURIComponent(roleFilter)}`
        : "";
    return apiClient<User[]>(`/api/admin/users${query}`);
  },

  async toggleVerifyOperator(userId: string): Promise<User> {
    return apiClient<User>(
      `/api/admin/users/${encodeURIComponent(userId)}/verify`,
      {
        method: "PATCH",
      }
    );
  },

  async getAllBatches(
    statusFilter: BatchStatus | "all" = "all"
  ): Promise<Batch[]> {
    const query =
      statusFilter && statusFilter !== "all"
        ? `?status=${encodeURIComponent(statusFilter)}`
        : "";
    return apiClient<Batch[]>(`/api/admin/batches${query}`);
  },

  async getTransactions(
    statusFilter: PaymentRecordStatus | "all" = "all"
  ): Promise<TransactionsResult> {
    const query =
      statusFilter && statusFilter !== "all"
        ? `?status=${encodeURIComponent(statusFilter)}`
        : "";
    return apiClient<TransactionsResult>(`/api/admin/payments${query}`);
  },
};
