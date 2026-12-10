import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Your Shopping Bag",
  description: "Review your selected homemade laddus and proceed to checkout.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}
