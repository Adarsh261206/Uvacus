"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  current: number;
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
}

interface PageItem {
  type: "page" | "ellipsis";
  value: number;
  key: string;
}

export function Pagination({ current, total, pageSize, onChange }: PaginationProps) {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;

  function getPages(): PageItem[] {
    const pages: PageItem[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push({ type: "page", value: i, key: `p-${i}` });
    } else {
      pages.push({ type: "page", value: 1, key: "p-1" });
      if (current > 3) pages.push({ type: "ellipsis", value: 0, key: "e-1" });
      for (let i = Math.max(2, current - 1); i <= Math.min(totalPages - 1, current + 1); i++)
        pages.push({ type: "page", value: i, key: `p-${i}` });
      if (current < totalPages - 2) pages.push({ type: "ellipsis", value: 0, key: "e-2" });
      pages.push({ type: "page", value: totalPages, key: `p-${totalPages}` });
    }
    return pages;
  }

  return (
    <div className="flex items-center justify-between gap-4 pt-4">
      <p className="text-sm text-charcoal-500">
        Showing {Math.min((current - 1) * pageSize + 1, total)}–{Math.min(current * pageSize, total)} of {total}
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(current - 1)}
          disabled={current <= 1}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-charcoal-500 transition-colors hover:bg-charcoal-100 disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {getPages().map((item) =>
          item.type === "ellipsis" ? (
            <span
              key={item.key}
              className="flex h-8 w-8 items-center justify-center text-xs text-charcoal-400"
            >
              ...
            </span>
          ) : (
            <button
              key={item.key}
              onClick={() => onChange(item.value)}
              className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                item.value === current ? "bg-brand text-white" : "text-charcoal-600 hover:bg-charcoal-100"
              }`}
            >
              {item.value}
            </button>
          ),
        )}
        <button
          onClick={() => onChange(current + 1)}
          disabled={current >= totalPages}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-charcoal-500 transition-colors hover:bg-charcoal-100 disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
