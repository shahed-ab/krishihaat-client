"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Eye,
  EyeOff,
  ShoppingBag,
  ShoppingBasket,
  Tractor,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { getDashboardPath } from "@/lib/auth-helpers";
import { batchService } from "@/services";

interface RegisterErrors {
  farmName?: string;
  name?: string;
  phone?: string;
  email?: string;
  district?: string;
  address?: string;
  password?: string;
}

function getSafeRedirect(raw: string | null): string | null {
  if (!raw) return null;
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return null;
}

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = getSafeRedirect(searchParams.get("redirect"));
  const initialRoleParam = searchParams.get("role");

  const {
    user,
    isLoading: isSessionLoading,
    register,
    loginWithGoogle,
  } = useSession();

  const [role, setRole] = useState<"user" | "operator">(
    initialRoleParam === "operator" ? "operator" : "user"
  );
  const [farmName, setFarmName] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [districts, setDistricts] = useState<string[]>([]);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  useEffect(() => {
    if (initialRoleParam === "operator") {
      setRole("operator");
    }
  }, [initialRoleParam]);

  useEffect(() => {
    if (!isSessionLoading && user) {
      router.replace(getDashboardPath(user.role));
    }
  }, [isSessionLoading, user, router]);

  useEffect(() => {
    let active = true;
    batchService.getDistricts().then((list) => {
      if (active) setDistricts(list);
    });
    return () => {
      active = false;
    };
  }, []);

  if (isSessionLoading || user) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-6">
        <div className="h-[580px] w-full max-w-lg animate-pulse rounded-card border border-border bg-card" />
      </div>
    );
  }

  function validate(): boolean {
    const nextErrors: RegisterErrors = {};

    if (role === "operator" && !farmName.trim()) {
      nextErrors.farmName = "Farm or farmer group name is required";
    }

    if (!name.trim()) {
      nextErrors.name = "Full name is required";
    }

    if (!phone.trim() || phone.trim().length < 8) {
      nextErrors.phone = "Enter a valid phone number";
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address";
    }

    if (!district.trim()) {
      nextErrors.district = "Please select your district";
    }

    if (!address.trim()) {
      nextErrors.address = "Address is required";
    }

    if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters";
    } else if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      nextErrors.password =
        "Password must include at least one uppercase and one lowercase letter";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const created = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        phone: phone.trim(),
        district: district.trim(),
        address: address.trim(),
        ...(role === "operator" ? { farmName: farmName.trim() } : {}),
      });
      toast.success(
        created.role === "operator"
          ? "Operator account created! Pending admin verification."
          : "Account created successfully!"
      );
      router.replace(redirectParam ?? getDashboardPath(created.role));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create account";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignup() {
    setIsGoogleLoading(true);
    try {
      await loginWithGoogle(redirectParam ?? "/dashboard", {
        role,
        farmName: role === "operator" ? farmName.trim() : "",
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Google sign-up failed"
      );
      setIsGoogleLoading(false);
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-4rem)] grid-cols-1 lg:grid-cols-2">
      {/* Left visual panel */}
      <div className="relative hidden overflow-hidden bg-primary lg:flex lg:flex-col lg:justify-between lg:p-10">
        <Image
          src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80"
          alt="Bangladeshi farmland"
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/70 to-primary/55" />

        <div className="relative z-10 flex items-center gap-2 text-white">
          <span className="flex size-8 items-center justify-center rounded-button bg-white/15 text-white">
            <ShoppingBasket className="size-4" />
          </span>
          <span className="font-heading text-lg font-bold tracking-tight">
            KrishiHaat
          </span>
        </div>

        <blockquote className="relative z-10 max-w-lg text-white">
          <p className="font-heading text-2xl font-bold leading-snug">
            &ldquo;Listing our orchard batches ahead of harvest gave 42 families
            in our cooperative fair, predictable income before a single mango
            was picked.&rdquo;
          </p>
          <footer className="mt-4 text-sm text-white/80">
            Barendra Fruit Cooperative · Dinajpur
          </footer>
        </blockquote>
      </div>

      {/* Right form panel */}
      <div className="flex items-center justify-center bg-background px-4 py-10 sm:px-6">
        <div className="w-full max-w-lg rounded-card border border-border bg-card p-6 shadow-sm sm:p-8">
          <h1 className="font-heading text-3xl font-bold text-foreground">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Join KrishiHaat as a buyer or a verified farmer group.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {/* Account Type Cards */}
            <div>
              <span className="mb-2 block text-xs font-semibold text-foreground">
                Account Type
              </span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setRole("user");
                    setErrors((prev) => ({ ...prev, farmName: undefined }));
                  }}
                  className={`flex items-start gap-3 rounded-card border p-3.5 text-left transition-colors ${
                    role === "user"
                      ? "border-primary bg-primary/10 ring-1 ring-primary"
                      : "border-border bg-card hover:bg-muted/50"
                  }`}
                >
                  <ShoppingBag
                    className={`mt-0.5 size-4 shrink-0 ${
                      role === "user"
                        ? "text-primary"
                        : "text-muted-foreground"
                    }`}
                  />
                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      User (Buyer)
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                      Pre-order seasonal harvests
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("operator")}
                  className={`flex items-start gap-3 rounded-card border p-3.5 text-left transition-colors ${
                    role === "operator"
                      ? "border-primary bg-primary/10 ring-1 ring-primary"
                      : "border-border bg-card hover:bg-muted/50"
                  }`}
                >
                  <Tractor
                    className={`mt-0.5 size-4 shrink-0 ${
                      role === "operator"
                        ? "text-primary"
                        : "text-muted-foreground"
                    }`}
                  />
                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      Operator (Farmer group)
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                      List &amp; fulfill harvest batches
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {role === "operator" && (
              <div>
                <label
                  htmlFor="reg-farm"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Farm / Group Name *
                </label>
                <input
                  id="reg-farm"
                  type="text"
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                  placeholder="Padma Green Growers"
                  className={`h-10 w-full rounded-button border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 ${
                    errors.farmName
                      ? "border-destructive focus:border-destructive focus:ring-destructive/20"
                      : "border-input focus:border-primary focus:ring-primary/20"
                  }`}
                />
                {errors.farmName && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-destructive">
                    <AlertCircle className="size-3.5 shrink-0" />
                    {errors.farmName}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-name"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rafiqul Islam"
                  className={`h-10 w-full rounded-button border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 ${
                    errors.name
                      ? "border-destructive focus:border-destructive focus:ring-destructive/20"
                      : "border-input focus:border-primary focus:ring-primary/20"
                  }`}
                />
                {errors.name && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-destructive">
                    <AlertCircle className="size-3.5 shrink-0" />
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-phone"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Phone
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 1711-223344"
                  className={`h-10 w-full rounded-button border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 ${
                    errors.phone
                      ? "border-destructive focus:border-destructive focus:ring-destructive/20"
                      : "border-input focus:border-primary focus:ring-primary/20"
                  }`}
                />
                {errors.phone && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-destructive">
                    <AlertCircle className="size-3.5 shrink-0" />
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-email"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className={`h-10 w-full rounded-button border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 ${
                    errors.email
                      ? "border-destructive focus:border-destructive focus:ring-destructive/20"
                      : "border-input focus:border-primary focus:ring-primary/20"
                  }`}
                />
                {errors.email && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-destructive">
                    <AlertCircle className="size-3.5 shrink-0" />
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-district"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  District
                </label>
                <select
                  id="reg-district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className={`h-10 w-full rounded-button border bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 ${
                    errors.district
                      ? "border-destructive focus:border-destructive focus:ring-destructive/20"
                      : "border-input focus:border-primary focus:ring-primary/20"
                  }`}
                >
                  <option value="">Select district</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                {errors.district && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-destructive">
                    <AlertCircle className="size-3.5 shrink-0" />
                    {errors.district}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-address"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Address
              </label>
              <input
                id="reg-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, road, area"
                className={`h-10 w-full rounded-button border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 ${
                  errors.address
                    ? "border-destructive focus:border-destructive focus:ring-destructive/20"
                    : "border-input focus:border-primary focus:ring-primary/20"
                }`}
              />
              {errors.address && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-destructive">
                  <AlertCircle className="size-3.5 shrink-0" />
                  {errors.address}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  className={`h-10 w-full rounded-button border bg-card pr-10 pl-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 ${
                    errors.password
                      ? "border-destructive focus:border-destructive focus:ring-destructive/20"
                      : "border-input focus:border-primary focus:ring-primary/20"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                6+ chars, one uppercase, one lowercase
              </p>
              {errors.password && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-destructive">
                  <AlertCircle className="size-3.5 shrink-0" />
                  {errors.password}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting || isGoogleLoading}
              className="h-10 w-full font-semibold"
            >
              {isSubmitting ? "Creating Account..." : "Create Account"}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting || isGoogleLoading}
            onClick={handleGoogleSignup}
            className="h-10 w-full gap-2 border-border bg-card font-medium text-foreground hover:bg-muted"
          >
            <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            {isGoogleLoading
              ? "Redirecting..."
              : `Continue with Google as ${role === "operator" ? "Operator" : "Buyer"}`}
          </Button>

          <p className="mt-5 text-center text-xs text-muted-foreground">
            Already have an account?{" "}
            <Link
              href={
                redirectParam
                  ? `/login?redirect=${encodeURIComponent(redirectParam)}`
                  : "/login"
              }
              className="font-semibold text-primary hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-6">
          <div className="h-[580px] w-full max-w-lg animate-pulse rounded-card border border-border bg-card" />
        </div>
      }
    >
      <RegisterFormContent />
    </Suspense>
  );
}
