import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  asChild?: boolean;
}

function Card({ className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-charcoal-300/20 bg-white p-6 shadow-sm transition-all duration-200 ease-out hover:border-brand/20 hover:shadow-md",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  action?: ReactNode;
}

function CardHeader({ title, description, action, className }: CardHeaderProps) {
  return (
    <div className={cn("mb-4 flex items-start justify-between gap-4", className)}>
      <div className="space-y-1">
        <h3 className="text-lg font-semibold text-charcoal-900">{title}</h3>
        {description && <p className="text-sm text-charcoal-500">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

interface CardContentProps extends HTMLAttributes<HTMLDivElement> {
  padding?: boolean;
}

function CardContent({ className, padding = true, children, ...props }: CardContentProps) {
  return (
    <div className={cn(padding && "", className)} {...props}>
      {children}
    </div>
  );
}

interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  align?: "left" | "right" | "center" | "between";
}

function CardFooter({ className, align = "right", children, ...props }: CardFooterProps) {
  return (
    <div
      className={cn(
        "mt-4 flex items-center gap-3 pt-4",
        align === "right" && "justify-end",
        align === "between" && "justify-between",
        align === "left" && "justify-start",
        align === "center" && "justify-center",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export { Card, CardHeader, CardContent, CardFooter };
