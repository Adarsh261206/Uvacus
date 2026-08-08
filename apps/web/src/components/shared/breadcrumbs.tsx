import type { Route } from "next";
import Link from "next/link";

import { JsonLd } from "./json-ld";

export interface BreadcrumbItem {
  label: string;
  href?: Route;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  const schemaItems = items.map((item) => ({
    name: item.label,
    href: item.href,
  }));

  const schemaJson = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: schemaItems.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      ...(item.href
        ? { item: `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://uvacas.com"}${item.href}` }
        : {}),
    })),
  });

  return (
    <>
      <JsonLd code={schemaJson} id="breadcrumb-schema" />
      <nav aria-label="Breadcrumb" className={className}>
        <ol className="flex items-center gap-2 text-sm text-charcoal-500">
          {items.map((item, i) => {
            const isLast = i === items.length - 1;
            return (
              <li key={item.label} className="flex items-center gap-2">
                {i > 0 && (
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                )}
                {isLast ? (
                  <span className="font-medium text-charcoal-900" aria-current="page">
                    {item.label}
                  </span>
                ) : (
                  <Link
                    href={item.href ?? "#"}
                    className="hover:text-brand focus-visible:outline-none focus-visible:underline"
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
