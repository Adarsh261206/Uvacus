"use client";

import { Slot } from "@radix-ui/react-slot";
import { forwardRef, useCallback, useState } from "react";
import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";

import { cn } from "@/lib/utils";

const variants = {
  primary:
    "bg-brand text-white hover:bg-primary-600 active:bg-primary-700 focus-visible:ring-2 focus-visible:ring-brand/50 disabled:bg-charcoal-300",
  secondary:
    "bg-cream-100 text-charcoal-900 hover:bg-cream-200 active:bg-cream-300 focus-visible:ring-2 focus-visible:ring-cream-300 disabled:opacity-50",
  outline:
    "border border-charcoal-300 text-charcoal-700 hover:border-charcoal-500 active:bg-charcoal-300/5 focus-visible:ring-2 focus-visible:ring-charcoal-300 disabled:opacity-50",
  ghost:
    "text-charcoal-700 hover:bg-charcoal-300/10 active:bg-charcoal-300/20 focus-visible:ring-2 focus-visible:ring-charcoal-300 disabled:opacity-50",
  danger:
    "bg-red-600 text-white hover:bg-red-700 active:bg-red-800 focus-visible:ring-2 focus-visible:ring-red-500/50 disabled:opacity-50",
} as const;

const sizes = {
  sm: "h-8 px-3 text-sm gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2.5",
  icon: "h-10 w-10",
} as const;

type Variant = keyof typeof variants;
type Size = keyof typeof sizes;

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  asChild?: boolean;
  loading?: boolean;
  icon?: ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      asChild = false,
      loading = false,
      icon,
      disabled,
      onClick,
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : "button";
    const [clicked, setClicked] = useState(false);

    const handleClick = useCallback(
      (e: MouseEvent<HTMLButtonElement>) => {
        setClicked(true);
        setTimeout(() => setClicked(false), 100);
        onClick?.(e);
      },
      [onClick],
    );

    return (
      <Comp
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-150 ease-out focus-visible:outline-none disabled:pointer-events-none",
          "hover:scale-[1.02] hover:shadow-md active:scale-[0.98]",
          clicked && "scale-[0.98]",
          variants[variant],
          sizes[size],
          className,
        )}
        disabled={disabled || loading}
        onClick={handleClick}
        {...props}
      >
        {loading ? (
          <svg
            className="h-4 w-4 animate-spin"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        ) : icon ? (
          <span className="shrink-0">{icon}</span>
        ) : null}
        {children}
      </Comp>
    );
  },
);

Button.displayName = "Button";

export { Button, type ButtonProps, variants as buttonVariants, sizes as buttonSizes };
