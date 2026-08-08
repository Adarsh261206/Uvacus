"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { FadeIn } from "@/components/shared/fade-in";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

function validateEmail(email: string): string | null {
  if (!email) return "Email is required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email address";
  return null;
}

function validatePassword(password: string): string | null {
  if (!password) return "Password is required";
  if (password.length < 8) return "Password must be at least 8 characters";
  return null;
}

export default function LoginPage() {
  const router = useRouter();
  const redirectTo = typeof window !== "undefined"
    ? (new URLSearchParams(window.location.search).get("redirect") ?? "/dashboard")
    : "/dashboard";
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function handleBlur(field: "email" | "password") {
    const value = field === "email" ? email : password;
    const error = field === "email" ? validateEmail(value) : validatePassword(value);
    setErrors((prev) => ({ ...prev, [field]: error }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");

    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    setErrors({ email: emailError, password: passwordError });

    if (emailError || passwordError) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        const msg = data.error ?? "Login failed. Please try again.";
        setServerError(msg);
        toast(msg, "error");
        return;
      }

      setSuccess(true);
      toast("Login successful! Redirecting...", "success");

      localStorage.setItem("accessToken", data.accessToken);

      setTimeout(() => router.push(redirectTo), 500);
    } catch {
      const msg = "Unable to connect. Please check your connection and try again.";
      setServerError(msg);
      toast(msg, "error");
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
          <h2 className="mt-4 text-2xl font-bold text-charcoal-900">Welcome back</h2>
          <p className="mt-1 text-sm text-charcoal-500">Log in to your UVACAS account.</p>
        </div>

        {serverError && (
          <div
            className={cn(
              "mb-4 animate-shake rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700",
            )}
            role="alert"
          >
            {serverError}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            Login successful! Redirecting to dashboard...
          </div>
        )}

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
              onBlur={() => handleBlur("email")}
              placeholder="you@company.com"
              className={cn(
                "flex h-10 w-full rounded-lg border px-3 py-2 text-sm text-charcoal-900 placeholder:text-charcoal-300 transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50",
                errors.email ? "border-red-400" : "border-charcoal-300",
              )}
              disabled={loading}
              autoComplete="email"
            />
            {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="block text-sm font-medium text-charcoal-700">
                Password
              </label>
              <NextLink
                href="/forgot-password"
                className="text-sm font-medium text-brand transition-colors duration-150 ease-out hover:text-primary-600"
              >
                Forgot password?
              </NextLink>
            </div>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => handleBlur("password")}
              placeholder="Enter your password"
              className={cn(
                "flex h-10 w-full rounded-lg border px-3 py-2 text-sm text-charcoal-900 placeholder:text-charcoal-300 transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50",
                errors.password ? "border-red-400" : "border-charcoal-300",
              )}
              disabled={loading}
              autoComplete="current-password"
            />
            {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-10 w-full items-center justify-center rounded-lg bg-brand px-4 text-sm font-medium text-white shadow-sm transition-all duration-150 ease-out hover:scale-[1.02] hover:bg-primary-600 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
          >
            {loading ? (
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
            ) : (
              "Log in"
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-charcoal-500">
          Don&apos;t have an account?{" "}
          <NextLink
            href="/register"
            className="font-medium text-brand transition-colors duration-150 ease-out hover:text-primary-600"
          >
            Sign up
          </NextLink>
        </p>
      </div>
    </FadeIn>
  );
}
