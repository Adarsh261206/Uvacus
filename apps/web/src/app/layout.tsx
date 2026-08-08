import { Archivo_Black, Cormorant_Garamond, Inter, Schibsted_Grotesk } from "next/font/google";
import type { ReactNode } from "react";

import { JsonLd } from "@/components/shared/json-ld";
import { WebVitalsReporter } from "@/components/shared/report-web-vitals";
import { ToastProvider } from "@/components/ui/toast";
import { organizationSchema } from "@/lib/seo/schema";
import { Providers } from "@/providers/providers";
import "../styles/globals.css";

const archivoBlack = Archivo_Black({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-condensed",
});

const schibstedGrotesk = Schibsted_Grotesk({
  weight: ["400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
});

const cormorantGaramond = Cormorant_Garamond({
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-serif",
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://uvacas.com";

export const metadata = {
  title: {
    default: "UVACAS — Premium Product Catalog",
    template: "%s | UVACAS",
  },
  description:
    "Discover premium products for your business needs. Browse our curated catalog of hampers, corporate gifts, wellness kits, and more.",
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "/" },
  openGraph: {
    siteName: "UVACAS",
    type: "website" as const,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image" as const },
  robots: { index: true, follow: true } as const,
};

export const viewport = {
  width: "device-width" as const,
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${archivoBlack.variable} ${schibstedGrotesk.variable} ${cormorantGaramond.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <JsonLd code={organizationSchema()} id="organization-schema" />
      </head>
      <body className="bg-surface font-sans text-neutral-900 antialiased" suppressHydrationWarning>
        <Providers>
          <ToastProvider>{children}</ToastProvider>
          <WebVitalsReporter />
        </Providers>
      </body>
    </html>
  );
}
