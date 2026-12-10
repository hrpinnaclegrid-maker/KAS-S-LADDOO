import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Track Your Order",
  description:
    "Check real-time kitchen preparation and dispatch status for your KAS Nourish & Nurture Foods order.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function TrackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
