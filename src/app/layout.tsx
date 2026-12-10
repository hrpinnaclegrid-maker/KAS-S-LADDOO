import type { Metadata } from "next";
import { Suspense } from "react";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { BRAND_CONFIG } from "@/config/brand";
import GlobalHeader from "@/components/GlobalHeader";
import GlobalCartDrawer from "@/components/GlobalCartDrawer";
import MobileBottomNav from "@/components/MobileBottomNav";
import FooterWrapper from "@/components/FooterWrapper";
import WhatsAppSupportButton from "@/components/WhatsAppSupportButton";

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
  metadataBase: new URL(BRAND_CONFIG.siteUrl),
  title: {
    default: "KAS Nourish & Nurture Foods | Artisanal Homemade Laddus by Dr. Afroz",
    template: "%s | KAS Nourish & Nurture Foods",
  },
  description:
    "KAS Nourish & Nurture Foods crafts 100% vegetarian, homemade laddus in pure desi cow ghee with zero refined sugar, sprouted millets, and dry fruits. FSSAI Reg. 23326011007341.",
  keywords: [
    "KAS Nourish & Nurture Foods",
    "Dr. Khan Afroz Shams",
    "Homemade Laddu",
    "Dry Fruits Laddu",
    "Millet Laddu",
    "Sprouted Ragi Laddu",
    "Desi Cow Ghee Laddus",
    "Zero Refined Sugar Sweets",
    "Nutritional Psychology",
    "Healthy Snacking India",
  ],
  authors: [{ name: BRAND_CONFIG.founder }],
  creator: BRAND_CONFIG.name,
  publisher: BRAND_CONFIG.name,
  icons: {
    icon: "/kas-logo.jpg",
    apple: "/kas-logo.jpg",
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "KAS Nourish & Nurture Foods | Artisanal Homemade Laddus",
    description:
      "Nourishing the Body. Nurturing the Mind. Inspiring Inner Harmony. 100% Vegetarian, Pure Desi Cow Ghee & Zero Refined Sugar.",
    url: "/",
    siteName: BRAND_CONFIG.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/products/kas-dryfruit-almond-date.jpg",
        width: 1200,
        height: 630,
        alt: "KAS Nourish & Nurture Foods — Artisanal Homemade Laddus",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "KAS Nourish & Nurture Foods | Artisanal Homemade Laddus",
    description:
      "100% vegetarian, homemade dry fruit & sprouted millet laddus crafted in pure desi cow ghee with zero refined sugar.",
    images: ["/products/kas-dryfruit-almond-date.jpg"],
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": ["Organization", "LocalBusiness"],
  name: BRAND_CONFIG.name,
  logo: `${BRAND_CONFIG.siteUrl}/kas-logo.jpg`,
  description:
    "Artisanal homemade dry fruits, sprouted millets, and ancient seeds laddus crafted in pure desi cow ghee with zero refined sugar.",
  founder: {
    "@type": "Person",
    name: BRAND_CONFIG.founder,
  },
  email: BRAND_CONFIG.contact.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: `${BRAND_CONFIG.address.line1}, ${BRAND_CONFIG.address.line2}`,
    addressLocality: BRAND_CONFIG.address.city,
    addressRegion: BRAND_CONFIG.address.state,
    postalCode: BRAND_CONFIG.address.postalCode,
    addressCountry: BRAND_CONFIG.address.country,
  },
  identifier: {
    "@type": "PropertyValue",
    propertyID: "FSSAI Registration Number",
    value: BRAND_CONFIG.fssai.regNo,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="h-full antialiased scroll-smooth">
      <body className={`${playfair.variable} ${jakarta.variable} font-sans min-h-full flex flex-col bg-[#FCFAF6] text-[#2D261E] pb-16 lg:pb-0 selection:bg-amber-200 selection:text-amber-950`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <CartProvider>
          <Suspense fallback={<div className="h-20 bg-[#FAF5EB]" />}>
            <GlobalHeader />
          </Suspense>
          <GlobalCartDrawer />
          <main id="main-content" className="flex-1 flex flex-col">{children}</main>
          <Suspense fallback={null}>
            <FooterWrapper />
            <MobileBottomNav />
            <WhatsAppSupportButton />
          </Suspense>
        </CartProvider>
      </body>
    </html>
  );
}
