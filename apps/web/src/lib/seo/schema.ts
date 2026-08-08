export interface SchemaOrganization {
  name: string;
  description: string;
  url: string;
  logo: string;
  founderName: string;
  founderDescription: string;
  sameAs: string[];
  areaServed: string;
}

export interface SchemaProduct {
  name: string;
  description: string;
  sku: string;
  price: number;
  currency?: string;
  availability?: "InStock" | "OutOfStock" | "PreOrder";
  url: string;
  image?: string;
  brand?: string;
}

export interface SchemaBreadcrumbItem {
  name: string;
  href?: string;
}

export interface SchemaFAQItem {
  question: string;
  answer: string;
}

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://uvacas.com";

export function organizationSchema(org?: Partial<SchemaOrganization>): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "UVACAS Gifting Solution",
    description:
      "India's premium corporate gifting platform for employee recognition, client appreciation, and event gifting.",
    url: siteUrl,
    logo: `${siteUrl}/logo.png`,
    founder: {
      "@type": "Person",
      name: "Shweta Karundia",
      description: "Company Secretary, M.Com, 12+ years corporate experience",
    },
    sameAs: [
      "https://linkedin.com/company/uvacas",
      "https://instagram.com/uvacas",
      "https://twitter.com/uvacas",
    ],
    areaServed: "India",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Corporate Gifting Services",
      itemListElement: [
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Employee Gifting" } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Client Gifting" } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Event Gifting" } },
      ],
    },
    ...org,
  };
  return JSON.stringify(data);
}

export function productSchema(product: SchemaProduct): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: product.currency ?? "INR",
      availability: `https://schema.org/${product.availability ?? "InStock"}`,
      url: product.url,
    },
    ...(product.image ? { image: product.image } : {}),
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
  };
  return JSON.stringify(data);
}

export function breadcrumbSchema(items: SchemaBreadcrumbItem[]): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      ...(item.href ? { item: `${siteUrl}${item.href}` } : {}),
    })),
  };
  return JSON.stringify(data);
}

export function faqSchema(items: SchemaFAQItem[]): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
  return JSON.stringify(data);
}

export function localBusinessSchema(city: string, description: string): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: `UVACAS — ${city}`,
    description,
    url: `${siteUrl}/gifts/${city.toLowerCase()}`,
    areaServed: city,
    priceRange: "₹200-₹5000",
    address: { "@type": "PostalAddress", addressLocality: city, addressCountry: "IN" },
  };
  return JSON.stringify(data);
}
