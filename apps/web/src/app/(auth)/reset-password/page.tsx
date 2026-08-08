"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { FadeIn } from "@/components/shared/fade-in";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export default function ResetPasswordPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const token = typeof window !== "undefined"
    ? (new URLSearchParams(window.location.search).get("token") ?? "")
    : "";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) {
      setError("Invalid or missing reset token. Please request a new reset link.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to reset password");
      setDone(true);
      toast("Password reset successful! Please log in.", "success");
      setTimeout(() => router.push("/login"), 1500);
    } catch (err) {
      setError((err as Error).message || "Failed to reset password");
      toast((err as Error).message || "Failed to reset password", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <FadeIn direction="up" duration={400}>
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <NextLink href="/" className="text-2xl font-bold tracking-tight text-brand">
            UVACAS
          </NextLink>
          <h2 className="mt-4 text-2xl font-bold text-charcoal-900">Set a new password</h2>
          <p className="mt-1 text-sm text-charcoal-500">
            {done ? "Your password has been updated." : "Choose a strong password for your account."}
          </p>
        </div>

        {done ? (
          <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-6 text-center">
            <p className="text-sm font-medium text-green-800">All set!</p>
            <p className="mt-1 text-xs text-green-700">Redirecting you to login…</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {!token && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                Invalid or missing reset token. Please request a new reset link.
              </div>
            )}
            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-sm font-medium text-charcoal-700">
                New password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className={cn(
                  "flex h-10 w-full rounded-lg border px-3 py-2 text-sm text-charcoal-900 placeholder:text-charcoal-300 transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50",
                  error ? "border-red-400" : "border-charcoal-300",
                )}
                disabled={loading}
                autoComplete="new-password"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="confirm" className="block text-sm font-medium text-charcoal-700">
                Confirm password
              </label>
              <input
                id="confirm"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Repeat your password"
                className={cn(
                  "flex h-10 w-full rounded-lg border px-3 py-2 text-sm text-charcoal-900 placeholder:text-charcoal-300 transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50",
                  error ? "border-red-400" : "border-charcoal-300",
                )}
                disabled={loading}
                autoComplete="new-password"
              />
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}

            <button
              type="submit"
              disabled={loading || !token}
              className="flex h-10 w-full items-center justify-center rounded-lg bg-brand px-4 text-sm font-medium text-white shadow-sm transition-all duration-150 ease-out hover:scale-[1.02] hover:bg-primary-600 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
            >
              {loading ? (
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                "Reset password"
              )}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-charcoal-500">
          <NextLink
            href="/login"
            className="font-medium text-brand transition-colors duration-150 ease-out hover:text-primary-600"
          >
            Back to login
          </NextLink>
        </p>
      </div>
    </FadeIn>
  );
}
