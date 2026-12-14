import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shop Homemade Dry Fruit & Millet Laddus",
  description:
    "Explore 100% vegetarian, zero-refined-sugar dry fruit, sprouted millet, and superseed laddus handcrafted daily in pure desi cow ghee. Free dispatch over ₹2,500.",
  alternates: {
    canonical: "/shop",
  },
  openGraph: {
    title: "Shop Homemade Dry Fruit & Millet Laddus | KAS Nourish & Nurture Foods",
    description:
      "Small-batch homemade laddus crafted with pure desi cow ghee, sprouted millets, Arabian dates, and premium nuts.",
    url: "/shop",
  },
};

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
