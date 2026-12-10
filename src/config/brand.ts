/**
 * Centralized brand, regulatory, and contact configuration for KAS Nourish & Nurture Foods.
 * Update contact channels here to propagate across header, footer, and structured SEO data.
 */
export const BRAND_CONFIG = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://kasfoods.com",
  name: "KAS Nourish & Nurture Foods",
  shortName: "KAS",
  subtitle: "Nourish & Nurture Foods",
  founder: "Dr. Khan Afroz Shams",
  founderCredentials: "Ph.D. Organizational Psychology, Certified Nutritional Counsellor",
  tagline: "Nourishing Every Generation, Naturally.",
  subTagline: "Healing Mind, Body & Soul",
  fssai: {
    regNo: "23326011007341",
    kindOfBusiness: "General Manufacturing, Retailer",
    authority: "Department of Food Safety, Government of Delhi",
  },
  address: {
    line1: "D 603 Ranjit Vihar -1, Plot No. 15",
    line2: "Sector 22, Dwarka, Palam",
    city: "New Delhi",
    district: "South West",
    state: "Delhi",
    postalCode: "110077",
    country: "IN",
    full: "D 603 Ranjit Vihar -1, Plot No. 15, Sector 22, Dwarka, Palam, South West, Delhi - 110077",
  },
  contact: {
    email: "drafroz1@gmail.com",
    whatsappDisplay: "+91 97739 00847",
    whatsappNumber: "919773900847",
    whatsappUrl:
      "https://wa.me/919773900847?text=Hello%20KAS%20Nourish%20%26%20Nurture%20Foods%20Team!%20I%20would%20like%20to%20inquire%20about%20your%20artisanal%20laddus.",
  },
} as const;
