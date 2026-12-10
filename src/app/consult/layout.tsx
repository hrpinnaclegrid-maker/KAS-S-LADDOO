import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Book a Personalized Dietary Consultation",
  description:
    "Schedule a one-on-one mindful nutrition and dietary consultation with Dr. Khan Afroz Shams for sustainable eating habits and holistic wellness.",
  alternates: {
    canonical: "/consult",
  },
  openGraph: {
    title: "Book a Dietary Consultation | KAS Nourish & Nurture Foods",
    description:
      "Personalized nutritional psychology and mindful eating guidance with Dr. Khan Afroz Shams.",
    url: "/consult",
  },
};

export default function ConsultLayout({ children }: { children: React.ReactNode }) {
  return children;
}
