import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mind, Body & Soul Philosophy",
  description:
    "Discover Dr. Khan Afroz Shams's holistic nutrition philosophy uniting nutritional psychology, chakra harmony, and traditional Indian superfoods.",
  alternates: {
    canonical: "/philosophy",
  },
  openGraph: {
    title: "Mind, Body & Soul Philosophy | KAS Nourish & Nurture Foods",
    description:
      "How nutritional psychology, chakra balance, and honest ingredients create mindful everyday nourishment.",
    url: "/philosophy",
  },
};

export default function PhilosophyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
