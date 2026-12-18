import type { User } from "@/types";
import { delay, store } from "./store";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: string;
  phone: string;
  district: string;
  address: string;
  farmName?: string;
}

export type UpdateProfileInput = Partial<
  Pick<User, "name" | "phone" | "district" | "address" | "farmName" | "image">
>;

export interface DemoRoleUsers {
  user: User;
  verifiedOperator: User;
  unverifiedOperator: User;
  admin: User;
}

export const authService = {
  async updateProfile(userId: string, input: UpdateProfileInput): Promise<User> {
    await delay();

    const idx = store.users.findIndex((u) => u._id === userId);
    if (idx === -1) {
      throw new Error("User account not found.");
    }

    const current = store.users[idx];
    const updated: User = {
      ...current,
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.phone !== undefined ? { phone: input.phone.trim() } : {}),
      ...(input.district !== undefined ? { district: input.district.trim() } : {}),
      ...(input.address !== undefined ? { address: input.address.trim() } : {}),
      ...(input.image !== undefined ? { image: input.image.trim() } : {}),
      ...(current.role === "operator" && input.farmName !== undefined
        ? { farmName: input.farmName.trim() }
        : {}),
    };

    store.users[idx] = updated;
    return { ...updated };
  },

  async getDemoRoleUsers(): Promise<DemoRoleUsers> {
    await delay();
    const user = store.users.find((u) => u.role === "user")!;
    const verifiedOperator = store.users.find(
      (u) => u.role === "operator" && u.isVerified
    )!;
    const unverifiedOperator = store.users.find(
      (u) => u.role === "operator" && !u.isVerified
    )!;
    const admin = store.users.find((u) => u.role === "admin")!;

    return {
      user: { ...user },
      verifiedOperator: { ...verifiedOperator },
      unverifiedOperator: { ...unverifiedOperator },
      admin: { ...admin },
    };
  },
};
