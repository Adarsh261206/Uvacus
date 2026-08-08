import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://uvacas.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = [
    { url: siteUrl, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 1.0 },
    { url: `${siteUrl}/products`, lastModified: new Date(), changeFrequency: "daily" as const, priority: 0.9 },
    { url: `${siteUrl}/gifts`, lastModified: new Date(), changeFrequency: "daily" as const, priority: 0.9 },
    { url: `${siteUrl}/solutions`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.8 },
    { url: `${siteUrl}/about`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.6 },
    { url: `${siteUrl}/contact`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.6 },
    { url: `${siteUrl}/pricing`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.5 },
  ];

  // Cities for programmatic SEO (placeholder — will be populated from DB)
  const cities = [
    "mumbai",
    "bangalore",
    "delhi",
    "pune",
    "hyderabad",
    "chennai",
    "kolkata",
    "ahmedabad",
    "jaipur",
    "lucknow",
  ];
  const cityPages = cities.map((city) => ({
    url: `${siteUrl}/gifts/${city}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  // Occasion pages
  const occasions = [
    "diwali",
    "holi",
    "new-year",
    "raksha-bandhan",
    "anniversary",
    "birthday",
    "welcome-kit",
  ];
  const occasionPages = occasions.map((occasion) => ({
    url: `${siteUrl}/gifts/${occasion}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticPages, ...cityPages, ...occasionPages];
}
