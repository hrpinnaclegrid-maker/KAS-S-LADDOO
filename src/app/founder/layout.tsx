import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Meet Dr. Khan Afroz Shams — Founder",
  description:
    "Meet Dr. Khan Afroz Shams (Ph.D. Organizational Psychology, Certified Nutritional Counsellor), founder of KAS Nourish & Nurture Foods in New Delhi.",
  alternates: {
    canonical: "/founder",
  },
  openGraph: {
    title: "Meet Dr. Khan Afroz Shams | KAS Nourish & Nurture Foods",
    description:
      "The story, academic credentials, and holistic wellness vision behind KAS Nourish & Nurture Foods.",
    url: "/founder",
  },
};

export default function FounderLayout({ children }: { children: React.ReactNode }) {
  return children;
}
