import type { Metadata } from "next";

export interface SEOProps {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
  noIndex?: boolean;
  canonical?: string;
  publishedTime?: string;
  modifiedTime?: string;
  type?: "website" | "article";
}

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://uvacas.com";
const siteName = "UVACAS — Corporate Gifting Platform";

export function buildMetadata({
  title,
  description,
  path,
  ogImage,
  noIndex,
  canonical,
  publishedTime,
  modifiedTime,
  type = "website",
}: SEOProps): Metadata {
  const url = `${siteUrl}${path}`;
  const imageUrl = ogImage ?? `${siteUrl}/og-default.png`;

  return {
    title,
    description,
    alternates: {
      canonical: canonical ?? url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName,
      type,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
    ...(noIndex
      ? { robots: { index: false, follow: false } }
      : {
          robots: {
            index: true,
            follow: true,
            "max-snippet": -1 as const,
            "max-image-preview": "large" as const,
          },
        }),
  };
}

export function buildProductMetadata(product: {
  name: string;
  description: string;
  slug: string;
  basePrice: number;
  images?: { media?: { file_path?: string } }[];
}): Metadata {
  const imagePath = product.images?.[0]?.media?.file_path;
  const imageUrl = imagePath ? `${siteUrl}${imagePath}` : `${siteUrl}/og-default.png`;

  const desc = product.description.slice(0, 155);

  return {
    title: `${product.name} | UVACAS`,
    description: desc,
    alternates: { canonical: `${siteUrl}/gifts/${product.slug}` },
    openGraph: {
      title: product.name,
      description: desc,
      url: `${siteUrl}/gifts/${product.slug}`,
      siteName,
      type: "website",
      images: [{ url: imageUrl, width: 1200, height: 630, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description: desc,
      images: [imageUrl],
    },
  };
}

export { siteUrl, siteName };
