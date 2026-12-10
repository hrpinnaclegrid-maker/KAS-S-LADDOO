import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Packaging Label Master (Front & Back)",
  description:
    "Uniform cream-and-gold Front & Back retail packaging label master for KAS Nourish & Nurture Foods (250 g packs).",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LabelsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
