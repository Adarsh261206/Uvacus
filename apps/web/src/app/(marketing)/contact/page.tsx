import type { Metadata } from "next";

import ContactContent from "@/components/contact-content";

export const metadata: Metadata = {
  title: "Contact Us — UVACAS",
  description:
    "Select products, set quantities, and send your enquiry. We respond with a custom quote within 24 hours.",
};

export default function ContactPage() {
  return <ContactContent />;
}
