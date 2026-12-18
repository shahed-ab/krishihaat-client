"use client";

import { useState } from "react";
import { Check, ChevronUp, LogOut, ShieldCheck, UserCog } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/hooks/useSession";
import { getRoleLabel } from "@/lib/auth";
import { authService } from "@/services";
import type { DemoRoleUsers } from "@/services/authService";
import type { User } from "@/types";

type SwitchTarget = keyof DemoRoleUsers;

const ROLE_OPTIONS: { key: SwitchTarget; label: string; hint: string }[] = [
  { key: "user", label: "Buyer (User)", hint: "Verified buyer account" },
  {
    key: "verifiedOperator",
    label: "Operator (Verified)",
    hint: "Can create & manage batches",
  },
  {
    key: "unverifiedOperator",
    label: "Operator (Unverified)",
    hint: "Pending admin verification",
  },
  { key: "admin", label: "Admin", hint: "Full platform control" },
];

export function DevRoleSwitcher() {
  const { user, setSession } = useSession();
  const [open, setOpen] = useState(false);
  const [switchingKey, setSwitchingKey] = useState<string | null>(null);
  const [demoUsers, setDemoUsers] = useState<DemoRoleUsers | null>(null);

  if (process.env.NODE_ENV !== "development") {
    return null;
  }

  async function handleSwitch(target: SwitchTarget, label: string) {
    setSwitchingKey(target);
    try {
      const accounts = demoUsers ?? (await authService.getDemoRoleUsers());
      if (!demoUsers) {
        setDemoUsers(accounts);
      }
      const nextUser: User = accounts[target];
      setSession(nextUser);
      toast.success(`Switched role to ${label}`);
      setOpen(false);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to switch role"
      );
    } finally {
      setSwitchingKey(null);
    }
  }

  function handleLogout() {
    setSession(null);
    toast.success("Switched to logged-out guest");
    setOpen(false);
  }

  const currentLabel = user
    ? `${getRoleLabel(user.role)}${
        user.role === "operator"
          ? user.isVerified
            ? " (Verified)"
            : " (Unverified)"
          : ""
      }`
    : "Guest";

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      {open && (
        <div className="w-64 rounded-card border border-border bg-card p-3 shadow-lg">
          <div className="mb-2 flex items-center justify-between border-b border-border pb-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <ShieldCheck className="size-3.5 text-primary" />
              Dev Role Switcher
            </span>
            <span className="text-[11px] text-muted-foreground">
              {currentLabel}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            {ROLE_OPTIONS.map((option) => {
              const matched =
                user &&
                ((option.key === "user" && user.role === "user") ||
                  (option.key === "admin" && user.role === "admin") ||
                  (option.key === "verifiedOperator" &&
                    user.role === "operator" &&
                    user.isVerified) ||
                  (option.key === "unverifiedOperator" &&
                    user.role === "operator" &&
                    !user.isVerified));

              return (
                <button
                  key={option.key}
                  type="button"
                  disabled={switchingKey !== null}
                  onClick={() => handleSwitch(option.key, option.label)}
                  className={`flex w-full items-center justify-between rounded-button px-2.5 py-1.5 text-left text-xs transition-colors ${
                    matched
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted text-foreground"
                  } disabled:opacity-60`}
                >
                  <div>
                    <div className="font-medium">{option.label}</div>
                    <div
                      className={`text-[10px] ${
                        matched
                          ? "text-primary-foreground/80"
                          : "text-muted-foreground"
                      }`}
                    >
                      {option.hint}
                    </div>
                  </div>
                  {matched && <Check className="size-3.5 shrink-0" />}
                </button>
              );
            })}

            <button
              type="button"
              disabled={switchingKey !== null}
              onClick={handleLogout}
              className="mt-1 flex w-full items-center gap-2 rounded-button border border-border px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-60"
            >
              <LogOut className="size-3.5" />
              Sign out (Guest)
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground shadow-md transition-colors hover:bg-muted"
      >
        <UserCog className="size-3.5 text-primary" />
        <span>Switch role: {currentLabel}</span>
        <ChevronUp
          className={`size-3.5 text-muted-foreground transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
    </div>
  );
}
