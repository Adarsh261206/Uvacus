"use client";

import NextLink from "next/link";
import { useState } from "react";

import { FadeIn } from "@/components/shared/fade-in";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

function validateEmail(email: string): string | null {
  if (!email) return "Email is required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email address";
  return null;
}

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const emailError = validateEmail(email);
    setError(emailError);
    if (emailError) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to send reset link");
      setDevResetUrl(data.devResetUrl ?? null);
      setSent(true);
      toast("Reset link sent! Check your email.", "success");
    } catch (err) {
      toast((err as Error).message || "Failed to send reset link", "error");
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
          <h2 className="mt-4 text-2xl font-bold text-charcoal-900">Reset your password</h2>
          <p className="mt-1 text-sm text-charcoal-500">
            Enter your email and we&apos;ll send you a reset link.
          </p>
        </div>

        {sent ? (
          <div className="space-y-4 rounded-lg border border-green-200 bg-green-50 px-4 py-6 text-center">
            <div>
              <p className="text-sm font-medium text-green-800">Check your email</p>
              <p className="mt-1 text-xs text-green-700">
                If an account exists with {email}, you&apos;ll receive a reset link shortly.
              </p>
            </div>
            {devResetUrl && (
              <div className="rounded-lg border border-green-300 bg-white p-3">
                <p className="text-xs font-medium text-green-800">Demo mode — no email server configured.</p>
                <a
                  href={devResetUrl}
                  className="mt-1 inline-block break-all text-xs font-medium text-brand hover:underline"
                >
                  Open reset link
                </a>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-sm font-medium text-charcoal-700">
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className={cn(
                  "flex h-10 w-full rounded-lg border px-3 py-2 text-sm text-charcoal-900 placeholder:text-charcoal-300 transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50",
                  error ? "border-red-400" : "border-charcoal-300",
                )}
                disabled={loading}
                autoComplete="email"
              />
              {error && <p className="text-xs text-red-500">{error}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex h-10 w-full items-center justify-center rounded-lg bg-brand px-4 text-sm font-medium text-white shadow-sm transition-all duration-150 ease-out hover:scale-[1.02] hover:bg-primary-600 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
            >
              {loading ? (
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
              ) : (
                "Send reset link"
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
