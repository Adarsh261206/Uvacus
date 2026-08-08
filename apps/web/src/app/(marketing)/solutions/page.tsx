import type { Metadata } from "next";

import SolutionsContent from "@/components/solutions-content";

export const metadata: Metadata = {
  title: "Solutions",
  description: "UVACAS gifting solutions for employee recognition, client appreciation, onboarding, and corporate events.",
};

export default function SolutionsPage() {
  return <SolutionsContent />;
}
