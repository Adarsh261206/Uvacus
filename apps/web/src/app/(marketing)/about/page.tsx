import type { Metadata } from "next";

import AboutContent from "@/components/about-content";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about UVACAS — India's premium corporate gifting service for modern enterprises.",
};

export default function AboutPage() {
  return <AboutContent />;
}
