import type { User } from "@/types";

export const mockUsers: User[] = [
  {
    _id: "user-admin-1",
    name: "Nadia Sultana",
    email: "admin@krishihaat.com",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    role: "admin",
    phone: "01711000001",
    district: "Dhaka",
    address: "House 14, Road 6, Dhanmondi, Dhaka",
    isVerified: true,
    createdAt: "2026-08-01T08:00:00.000Z",
  },
  {
    _id: "user-op-1",
    name: "Abdur Rahman",
    email: "operator@krishihaat.com",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    role: "operator",
    phone: "01712000101",
    district: "Rajshahi",
    address: "Charghat Orchard Lane, Rajshahi",
    farmName: "Padma Green Growers",
    isVerified: true,
    createdAt: "2026-08-05T08:00:00.000Z",
  },
  {
    _id: "user-op-2",
    name: "Farida Begum",
    email: "sundarban.coop@krishihaat.com",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    role: "operator",
    phone: "01819000202",
    district: "Satkhira",
    address: "Shyamnagar Bazar Road, Satkhira",
    farmName: "Sundarbans Harvest Co-op",
    isVerified: true,
    createdAt: "2026-08-08T08:00:00.000Z",
  },
  {
    _id: "user-op-3",
    name: "Kamrul Islam",
    email: "sylhet.valley@krishihaat.com",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    role: "operator",
    phone: "01911000303",
    district: "Sylhet",
    address: "Jaintiapur Hill Track, Sylhet",
    farmName: "Surma Valley Farmers",
    isVerified: false,
    createdAt: "2026-12-10T10:30:00.000Z",
  },
  {
    _id: "user-buyer-1",
    name: "Tasnim Ahmed",
    email: "user@krishihaat.com",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    role: "user",
    phone: "01715112233",
    district: "Dhaka",
    address: "Flat 4B, Block C, Banani, Dhaka",
    isVerified: true,
    createdAt: "2026-09-12T12:00:00.000Z",
  },
  {
    _id: "user-buyer-2",
    name: "Rafiqul Hasan",
    email: "rafiq@example.com",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    role: "user",
    phone: "01816223344",
    district: "Chattogram",
    address: "22 Nasirabad Housing Society, Chattogram",
    isVerified: true,
    createdAt: "2026-09-20T14:00:00.000Z",
  },
  {
    _id: "user-buyer-3",
    name: "Meherun Nesa",
    email: "meher@example.com",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    role: "user",
    phone: "01617334455",
    district: "Sylhet",
    address: "Zindabazar East, Sylhet",
    isVerified: true,
    createdAt: "2026-10-03T11:15:00.000Z",
  },
];

export const mockPasswords: Record<string, string> = {
  "admin@krishihaat.com": "Admin@123",
  "operator@krishihaat.com": "Operator@123",
  "user@krishihaat.com": "User@123",
  "sundarban.coop@krishihaat.com": "Operator@123",
  "sylhet.valley@krishihaat.com": "Operator@123",
  "rafiq@example.com": "User@123",
  "meher@example.com": "User@123",
};
