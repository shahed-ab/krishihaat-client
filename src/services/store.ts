import {
  mockBatches,
  mockCrops,
  mockOrders,
  mockPasswords,
  mockPayments,
  mockUsers,
} from "@/mock";
import type { Batch, Crop, Order, Payment, User } from "@/types";

export const delay = (ms = 400): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const store: {
  users: User[];
  passwords: Record<string, string>;
  crops: Crop[];
  batches: Batch[];
  orders: Order[];
  payments: Payment[];
} = {
  users: mockUsers.map((u) => ({ ...u })),
  passwords: { ...mockPasswords },
  crops: mockCrops.map((c) => ({ ...c })),
  batches: mockBatches.map((b) => ({ ...b })),
  orders: mockOrders.map((o) => ({ ...o })),
  payments: mockPayments.map((p) => ({ ...p })),
};

let seq = 100;
export const nextId = (prefix: string): string => {
  seq += 1;
  return `${prefix}-${Date.now()}-${seq}`;
};

export const generateTranId = (): string => {
  seq += 1;
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `KH-${datePart}-${seq}`;
};

export const generateValId = (): string => {
  seq += 1;
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  return `VAL-${datePart}-${seq}`;
};

export const getTodayDateString = (): string =>
  new Date().toISOString().slice(0, 10);
