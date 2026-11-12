import type { Metadata } from "next";
import { Suspense } from "react";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import GlobalHeader from "@/components/GlobalHeader";
import GlobalCartDrawer from "@/components/GlobalCartDrawer";
import MobileBottomNav from "@/components/MobileBottomNav";
import FooterWrapper from "@/components/FooterWrapper";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "KAS Nourish & Nurture Foods | Artisanal Homemade Laddus by Dr. Afroz",
  description:
    "KAS Nourish & Nurture Foods crafts 100% homemade, pure desi cow ghee laddus with zero refined sugar, sprouted millets, and premium nuts. Founded by Dr. Khan Afroz Shams.",
  keywords: [
    "KAS Nourish & Nurture Foods",
    "Dr. Khan Afroz Shams",
    "Homemade Laddu",
    "Dry Fruits Laddu",
    "Millet Laddu",
    "A2 Cow Ghee Laddus",
    "Zero Refined Sugar Sweets",
    "Nutritional Psychology",
    "Chakra Balance Food",
    "Healthy Snacking India"
  ],
  authors: [{ name: "Dr. Khan Afroz Shams" }],
  openGraph: {
    title: "KAS Nourish & Nurture Foods | Artisanal Homemade Laddus",
    description: "Nourishing the Body. Nurturing the Mind. Inspiring Inner Harmony. 100% Desi Cow Ghee & Zero Refined Sugar.",
    type: "website"
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="h-full antialiased scroll-smooth">
      <body className={`${playfair.variable} ${jakarta.variable} font-sans min-h-full flex flex-col bg-[#FCFAF6] text-[#2D261E] pb-16 lg:pb-0 selection:bg-amber-200 selection:text-amber-950`}>
        <CartProvider>
          <Suspense fallback={<div className="h-20 bg-[#FAF5EB]" />}>
            <GlobalHeader />
          </Suspense>
          <GlobalCartDrawer />
          <main id="main-content" className="flex-1 flex flex-col">{children}</main>
          <FooterWrapper />
          <Suspense fallback={null}>
            <MobileBottomNav />
          </Suspense>
        </CartProvider>
      </body>
    </html>
  );
}
