import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  variant?: "default" | "no-programs" | "no-recipients" | "no-orders" | "no-results";
  className?: string;
}

const variantIcons: Record<string, string> = {
  default: "text-charcoal-400",
  "no-programs": "text-brand",
  "no-recipients": "text-gold-500",
  "no-orders": "text-charcoal-500",
  "no-results": "text-charcoal-400",
};

function EmptyState({ icon, title, description, action, variant = "default", className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-charcoal-300/20 px-6 py-16 text-center",
        className,
      )}
    >
      {icon && <div className={cn("mb-4", variantIcons[variant])}>{icon}</div>}
      <h3 className="text-lg font-semibold text-charcoal-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-charcoal-500">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export { EmptyState };
