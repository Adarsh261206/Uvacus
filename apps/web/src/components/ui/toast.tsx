"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useCallback } from "react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { useUIStore, type ToastVariant } from "@/stores/ui.store";

const variantStyles: Record<string, string> = {
  success: "border-green-200 bg-green-50 text-green-800",
  error: "border-red-200 bg-red-50 text-red-800",
  warning: "border-yellow-200 bg-yellow-50 text-yellow-800",
  info: "border-brand/20 bg-cream-50 text-charcoal-700",
};

const variantIcons: Record<string, ReactNode> = {
  success: <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />,
  error: <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />,
  warning: <AlertCircle className="h-4 w-4 shrink-0 text-yellow-600" />,
  info: <Info className="h-4 w-4 shrink-0 text-brand" />,
};

export function ToastContainer() {
  const toasts = useUIStore((s) => s.toasts);
  const removeToast = useUIStore((s) => s.removeToast);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            "animate-fade-in flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg",
            "min-w-[300px] max-w-[420px]",
            variantStyles[toast.variant] ?? variantStyles.info,
          )}
          style={{
            animationDuration: "300ms",
            animationTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {variantIcons[toast.variant] ?? null}
          <p className="flex-1 text-sm">{toast.message}</p>
          <button
            onClick={() => removeToast(toast.id)}
            className="shrink-0 opacity-60 transition-opacity hover:opacity-100"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function useToast() {
  const addToast = useUIStore((s) => s.addToast);

  const toast = useCallback(
    (message: string, variant?: ToastVariant, duration?: number) => {
      addToast({ message, variant: variant ?? "info", duration });
    },
    [addToast],
  );

  const success = useCallback((message: string, duration?: number) => toast(message, "success", duration), [toast]);
  const error = useCallback((message: string, duration?: number) => toast(message, "error", duration), [toast]);
  const warning = useCallback((message: string, duration?: number) => toast(message, "warning", duration), [toast]);
  const info = useCallback((message: string, duration?: number) => toast(message, "info", duration), [toast]);

  return { toast, success, error, warning, info };
}

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  return (
    <>
      {children}
      <ToastContainer />
    </>
  );
}
