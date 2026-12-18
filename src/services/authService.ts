import type { User, UserRole } from "@/types";
import { delay, nextId, store } from "./store";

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
  async login(email: string, password: string): Promise<User> {
    await delay();

    if (!email.trim() || !password) {
      throw new Error("Email and password are required.");
    }

    if (password.length < 6) {
      throw new Error("Password must be at least 6 characters.");
    }

    const emailLower = email.trim().toLowerCase();
    const user = store.users.find((u) => u.email.toLowerCase() === emailLower);
    const expectedPassword = store.passwords[emailLower];
    if (!user || expectedPassword !== password) {
      throw new Error("Invalid email or password");
    }

    return { ...user };
  },

  async loginWithGoogle(): Promise<User> {
    await delay();
    const buyer = store.users.find((u) => u.role === "user");
    if (!buyer) {
      throw new Error("Demo buyer account not available.");
    }
    return { ...buyer };
  },

  async register(input: RegisterInput): Promise<User> {
    await delay();

    if (
      !input.name.trim() ||
      !input.email.trim() ||
      !input.phone.trim() ||
      !input.district.trim() ||
      !input.address.trim()
    ) {
      throw new Error("All required profile fields must be filled in.");
    }

    if (
      input.password.length < 6 ||
      !/[A-Z]/.test(input.password) ||
      !/[a-z]/.test(input.password)
    ) {
      throw new Error(
        "Password must be at least 6 characters with one uppercase and one lowercase letter."
      );
    }

    const emailLower = input.email.trim().toLowerCase();
    if (store.users.some((u) => u.email.toLowerCase() === emailLower)) {
      throw new Error("An account with this email already exists.");
    }

    const role: UserRole = input.role === "operator" ? "operator" : "user";

    if (role === "operator" && !input.farmName?.trim()) {
      throw new Error("Farm or farmer group name is required for operators.");
    }

    const newUser: User = {
      _id: nextId("user"),
      name: input.name.trim(),
      email: emailLower,
      image:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
      role,
      phone: input.phone.trim(),
      district: input.district.trim(),
      address: input.address.trim(),
      ...(role === "operator" ? { farmName: input.farmName!.trim() } : {}),
      isVerified: role !== "operator",
      createdAt: new Date().toISOString(),
    };

    store.users.unshift(newUser);
    store.passwords[emailLower] = input.password;
    return { ...newUser };
  },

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
