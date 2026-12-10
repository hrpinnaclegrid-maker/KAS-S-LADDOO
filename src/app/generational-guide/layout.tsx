import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Generational Nutrition Guide",
  description:
    "Find the right handmade dry fruit or sprouted millet laddu for every life stage—children, working professionals, expectant mothers, and elders.",
  alternates: {
    canonical: "/generational-guide",
  },
  openGraph: {
    title: "Generational Nutrition Guide | KAS Nourish & Nurture Foods",
    description:
      "Thoughtful nourishment tailored for children, young professionals, mothers, and elders.",
    url: "/generational-guide",
  },
};

export default function GenerationalGuideLayout({ children }: { children: React.ReactNode }) {
  return children;
}
