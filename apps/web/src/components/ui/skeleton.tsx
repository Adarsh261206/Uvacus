import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "text" | "circular" | "rectangular" | "card" | "table-row";
}

function Skeleton({ className, variant = "text", ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse rounded bg-charcoal-300/20",
        variant === "text" && "h-4 w-full rounded",
        variant === "circular" && "rounded-full",
        variant === "rectangular" && "h-48 w-full rounded-xl",
        variant === "card" && "h-64 w-full rounded-xl",
        variant === "table-row" && "h-12 w-full rounded",
        className,
      )}
      {...props}
    />
  );
}

function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn("space-y-3", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={`skeleton-${i}`} /* eslint-disable-line react/no-array-index-key */
          variant="text"
          className={cn(i === lines - 1 && lines > 1 && "w-3/4", i === 0 && lines > 1 && "w-1/2")}
        />
      ))}
    </div>
  );
}

export { Skeleton, SkeletonText };
