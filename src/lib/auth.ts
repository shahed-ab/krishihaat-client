import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins/jwt";
import { MongoClient } from "mongodb";

const globalForMongo = globalThis as typeof globalThis & {
  _krishihaatMongoClient?: MongoClient;
};

const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const mongoClient =
  globalForMongo._krishihaatMongoClient ?? new MongoClient(mongoUri);

if (process.env.NODE_ENV !== "production") {
  globalForMongo._krishihaatMongoClient = mongoClient;
}

const db = mongoClient.db(process.env.DB_NAME || undefined);

const trustedOrigins = Array.from(
  new Set(
    [
      process.env.BETTER_AUTH_URL || "",
      ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS || "").split(","),
    ]
      .map((origin) => origin.trim())
      .filter(Boolean)
  )
);

function readOAuthSignupCookie(
  headers?: Headers | null
): { role?: string; farmName?: string } | null {
  const cookieHeader = headers?.get("cookie") || "";
  if (!cookieHeader) return null;
  const match = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("kh_oauth_signup="));
  if (!match) return null;
  try {
    const raw = decodeURIComponent(match.slice("kh_oauth_signup=".length));
    const parsed = JSON.parse(raw) as { role?: unknown; farmName?: unknown };
    return {
      role: typeof parsed.role === "string" ? parsed.role : undefined,
      farmName: typeof parsed.farmName === "string" ? parsed.farmName : undefined,
    };
  } catch {
    return null;
  }
}

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client: mongoClient,
    transaction: false,
  }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      district: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      address: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      farmName: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      isVerified: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, ctx) => {
          const userRecord = user as Record<string, unknown>;
          const cookieData = readOAuthSignupCookie(
            ctx?.request?.headers ?? ctx?.headers ?? null
          );
          const requestedRole = cookieData?.role ?? userRecord.role;
          const safeRole =
            requestedRole === "user" || requestedRole === "operator"
              ? requestedRole
              : "user";

          const existingFarmName =
            typeof userRecord.farmName === "string"
              ? userRecord.farmName.trim()
              : "";
          const cookieFarmName = cookieData?.farmName?.trim() || "";
          const safeFarmName =
            safeRole === "operator"
              ? existingFarmName || cookieFarmName
              : "";

          return {
            data: {
              ...user,
              role: safeRole,
              farmName: safeFarmName,
              isVerified: false,
            },
          };
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
        }),
      },
    }),
  ],
});
