import { NextResponse } from "next/server";

import { requireAdmin , handleApiError } from "@/lib/auth";

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}

function capitalizeWords(text: string): string {
  return text.replace(/\b\w/g, (c) => c.toUpperCase());
}

const categoryKeywords: Record<string, string[]> = {
  hampers: ["corporate gifts", "gift hampers", "business gifting", "premium hampers"],
  premium: ["luxury gifts", "premium corporate gifts", "executive gifting", "high-end gifts"],
  "eco-friendly": ["eco friendly gifts", "sustainable corporate gifts", "green gifting", "environmental gifts"],
  wellness: ["wellness gifts", "employee wellness", "self care gifts", "corporate wellness"],
  merchandise: ["branded merchandise", "corporate merchandise", "promotional products", "custom merchandise"],
  festive: ["festive gifts", "Diwali gifts", "corporate festive gifting", "celebration gifts"],
  "welcome-kits": ["welcome kits", "employee onboarding", "new hire gifts", "corporate welcome"],
  celebrations: ["celebration gifts", "birthday gifts", "anniversary gifts", "corporate celebrations"],
  uncategorized: ["corporate gifts", "business gifts", "premium gifting"],
};

function generateTitle(name: string, categoryLabel: string, categorySlug: string): string {
  const keywords = categoryKeywords[categorySlug] ?? ["corporate gifts"];
  const secondary = keywords[0] ?? "corporate gifts";
  const brand = "UVACAS";

  const title1 = `${name} | Best ${capitalizeWords(secondary)} | ${brand}`;
  if (title1.length <= 70) return title1;

  const title2 = `${name} – Premium ${capitalizeWords(secondary)}`;
  if (title2.length <= 70) return title2;

  const title3 = `${name} – ${capitalizeWords(secondary)}`;
  if (title3.length <= 70) return title3;

  return truncate(`${name} | ${brand}`, 70);
}

function generateDescription(
  name: string,
  shortDescription: string,
  description: string,
  categoryLabel: string,
  features: string[],
  specs: Record<string, string>,
): string {
  const cleanDesc = shortDescription || description?.replace(/<[^>]*>/g, "") || "";
  const topFeature = features?.length ? features[0] : "";
  const specEntries = Object.entries(specs ?? {});
  const specStr = specEntries.slice(0, 2).map(([k, v]) => `${k}: ${v}`).join(", ");

  const parts: string[] = [`Explore ${name}`];

  if (cleanDesc) {
    const firstSentence = cleanDesc.split(/[.!?]/)[0];
    if (firstSentence) {
      parts.push(`– ${firstSentence.toLowerCase()}`);
    }
  }

  if (topFeature) {
    parts.push(`Features ${topFeature.toLowerCase()}.`);
  }

  if (specStr) {
    parts.push(`(${specStr})`);
  }

  const catLabel = categoryLabel?.toLowerCase() || "corporate gifting";
  parts.push(`Perfect for ${catLabel} at UVACAS. Shop now!`);

  return truncate(parts.join(" ").replace(/\s+/g, " ").trim(), 160);
}

function generateSlugSuggestion(name: string): string {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (base.length <= 60) return base;
  return truncate(base, 60);
}

function generateKeywords(name: string, categoryLabel: string, features: string[]): string[] {
  const keywords = [name.toLowerCase(), categoryLabel.toLowerCase()];
  if (features && features.length > 0) {
    for (const f of features.slice(0, 3)) {
      keywords.push(f.toLowerCase());
    }
  }
  return [...new Set(keywords)];
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const { name, shortDescription, description, category, categorySlug, features, specs } = body;

    if (!name) {
      return NextResponse.json({ error: "Product name is required" }, { status: 400 });
    }

    const title = generateTitle(name, category || "Corporate Gifts", categorySlug || "uncategorized");
    const seoDescription = generateDescription(name, shortDescription, description, category, features || [], specs || {});
    const slug = generateSlugSuggestion(name);
    const keywords = generateKeywords(name, category || "Corporate Gifts", features || []);

    return NextResponse.json({
      title,
      description: seoDescription,
      slug,
      keywords,
      focusPhrase: keywords[0] ?? name.toLowerCase(),
    });  } catch (error) {
    return handleApiError(error, "Failed to generate SEO");
  }
}
