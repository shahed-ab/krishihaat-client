"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { apiClient } from "@/lib/apiClient";

export default function AuthCheckPage() {
  const { user, isLoading: isSessionLoading } = useSession();
  const [result, setResult] = useState<unknown>(null);
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const checkApiMe = useCallback(async () => {
    setIsChecking(true);
    setError(null);
    setResult(null);
    try {
      const data = await apiClient("/api/me");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    if (!isSessionLoading && user) {
      checkApiMe();
    }
  }, [isSessionLoading, user, checkApiMe]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-heading text-2xl font-bold text-foreground">
        Dev Auth Check (GET /api/me)
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Temporary page to verify BetterAuth JWT verification against Express.
      </p>

      <div className="mt-6 rounded-card border border-border bg-card p-6 space-y-4">
        <div className="text-sm">
          <span className="font-semibold">Client session:</span>{" "}
          {isSessionLoading
            ? "Loading..."
            : user
              ? `${user.name} (${user.email}, role: ${user.role})`
              : "Not signed in"}
        </div>

        <div className="flex gap-3">
          <Button onClick={checkApiMe} disabled={isChecking}>
            {isChecking ? "Checking..." : "Call GET /api/me"}
          </Button>
          {!user && (
            <Link href="/login?redirect=/dev/auth-check">
              <Button variant="outline">Go to Login</Button>
            </Link>
          )}
        </div>

        {error && (
          <div className="rounded-button border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            Error: {error}
          </div>
        )}

        {result !== null && (
          <pre className="overflow-x-auto rounded-button border border-border bg-muted p-4 text-xs text-foreground">
            {JSON.stringify(result, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}
