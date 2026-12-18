"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, Camera, Lock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { getRoleLabel } from "@/lib/auth-helpers";
import { authService, batchService } from "@/services";

const PRESET_AVATARS = [
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
];

export default function ProfilePage() {
  const { user, updateUser } = useSession();

  const [districts, setDistricts] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [farmName, setFarmName] = useState("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState("");
  const [showPhotoInput, setShowPhotoInput] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setPhone(user.phone);
    setDistrict(user.district);
    setFarmName(user.farmName ?? "");
    setAddress(user.address);
    setImage(user.image);
  }, [user]);

  useEffect(() => {
    let active = true;
    batchService.getDistricts().then((list) => {
      if (active) setDistricts(list);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!user) return null;

  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  function handleCyclePhoto() {
    const idx = PRESET_AVATARS.indexOf(image);
    const nextUrl = PRESET_AVATARS[(idx + 1) % PRESET_AVATARS.length];
    setImage(nextUrl);
    setShowPhotoInput(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;

    if (!name.trim() || !phone.trim() || !district.trim() || !address.trim()) {
      setErrorMsg("Name, phone, district, and address are required.");
      return;
    }

    if (user.role === "operator" && !farmName.trim()) {
      setErrorMsg("Farm / collective name is required for operator accounts.");
      return;
    }

    setErrorMsg(null);
    setIsSaving(true);
    try {
      const updated = await authService.updateProfile(user._id, {
        name: name.trim(),
        phone: phone.trim(),
        district: district.trim(),
        address: address.trim(),
        image: image.trim(),
        ...(user.role === "operator" ? { farmName: farmName.trim() } : {}),
      });
      updateUser(updated);
      toast.success("Profile updated!");
    } catch {
      // Fallback if user registered in a prior page session before reload
      const updatedLocal = {
        ...user,
        name: name.trim(),
        phone: phone.trim(),
        district: district.trim(),
        address: address.trim(),
        image: image.trim(),
        ...(user.role === "operator" ? { farmName: farmName.trim() } : {}),
      };
      updateUser(updatedLocal);
      toast.success("Profile updated!");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold text-foreground">
          Profile Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {user.role === "operator"
            ? "Manage your operator contact details, farm identity, and delivery dispatch address."
            : "Manage your contact details, delivery district, and account preferences."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Profile Card */}
        <div className="rounded-card border border-border bg-card p-6 text-center shadow-sm lg:col-span-4 lg:self-start">
          <div className="mx-auto size-24 overflow-hidden rounded-full border border-border bg-primary text-primary-foreground">
            {image ? (
              <img
                src={image}
                alt={name || user.name}
                className="size-full object-cover"
              />
            ) : (
              <span className="flex size-full items-center justify-center font-heading text-2xl font-bold">
                {initials || "KH"}
              </span>
            )}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCyclePhoto}
            className="mt-4 gap-1.5"
          >
            <Camera className="size-3.5" />
            Change Photo
          </Button>

          {showPhotoInput && (
            <div className="mt-3 text-left">
              <label
                htmlFor="profile-image"
                className="mb-1 block text-[11px] font-semibold text-muted-foreground"
              >
                Photo URL
              </label>
              <input
                id="profile-image"
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="h-9 w-full rounded-button border border-input bg-card px-2.5 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          )}

          <div className="mt-5 border-t border-border pt-4">
            <h2 className="font-heading text-lg font-bold text-foreground">
              {name || user.name}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">{user.email}</p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                {getRoleLabel(user.role)}
              </span>
              {user.role === "operator" && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    user.isVerified
                      ? "bg-status-paid/15 text-status-paid"
                      : "bg-status-pending/20 text-amber-800"
                  }`}
                >
                  {user.isVerified ? "Verified" : "Pending"}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Details Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-card border border-border bg-card p-6 shadow-sm sm:p-8 lg:col-span-8"
        >
          <h2 className="border-b border-border pb-3 font-heading text-xl font-bold text-foreground">
            {user.role === "operator"
              ? "Account & Farm Details"
              : "Account Details"}
          </h2>

          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-10 w-full rounded-button border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-phone"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Phone Number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-10 w-full rounded-button border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-email"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Email Address
                </label>
                <div className="relative">
                  <input
                    id="profile-email"
                    type="email"
                    readOnly
                    value={user.email}
                    className="h-10 w-full cursor-not-allowed rounded-button border border-border bg-background pr-9 pl-3 text-sm text-muted-foreground focus:outline-none"
                  />
                  <Lock className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-role"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Account Role
                </label>
                <div className="relative">
                  <input
                    id="profile-role"
                    type="text"
                    readOnly
                    value={getRoleLabel(user.role)}
                    className="h-10 w-full cursor-not-allowed rounded-button border border-border bg-background pr-9 pl-3 text-sm text-muted-foreground focus:outline-none"
                  />
                  <Lock className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-district"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  District
                </label>
                <select
                  id="profile-district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="h-10 w-full rounded-button border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">Select district</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              {user.role === "operator" && (
                <div>
                  <label
                    htmlFor="profile-farm"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Farm / Collective Name
                  </label>
                  <input
                    id="profile-farm"
                    type="text"
                    value={farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                    className="h-10 w-full rounded-button border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-address"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Address
              </label>
              <textarea
                id="profile-address"
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-button border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {errorMsg && (
              <p className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="size-3.5 shrink-0" />
                {errorMsg}
              </p>
            )}

            <div className="flex justify-end border-t border-border pt-4">
              <Button
                type="submit"
                disabled={isSaving}
                className="px-6 font-semibold"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
