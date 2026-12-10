"use client";

import React, { useState } from "react";
import { Printer, Sparkles, ShieldCheck, CheckCircle2 } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";

interface LabelVariety {
  id: number;
  isCoreFive: boolean;
  title: string;
  subtitle: string;
  accentHex: string;
  accentName: string;
  image: string;
  ingredients: string;
  allergens: string;
  verificationNote: string;
}

const VARIETIES: LabelVariety[] = [
  {
    id: 1,
    isCoreFive: true,
    title: "ROYAL NUT DELIGHT",
    subtitle: "Royal Date, Almond & Pistachio Laddu",
    accentHex: "#7C2D12",
    accentName: "Burgundy / Antique Gold",
    image: "/products/kas-dryfruit-almond-date.jpg",
    ingredients:
      "Dates, almonds, cashews, pistachios, cardamom powder; raisins (if used); ghee (if used); rose petals (only if used as garnish).",
    allergens:
      "Contains: Almonds, cashews and pistachios (tree nuts). Also contains milk if ghee is used.",
    verificationNote:
      "Declare optional raisins, ghee, or rose-petal garnish only when actually used in the batch.",
  },
  {
    id: 2,
    isCoreFive: true,
    title: "ANJEER HARMONY",
    subtitle: "Anjeer, Walnut & Almond Laddu",
    accentHex: "#3F6212",
    accentName: "Olive Green / Warm Gold",
    image: "/products/kas-dryfruit-cashew-anjeer.jpg",
    ingredients:
      "Dried figs (anjeer), dates, almonds, walnuts, pistachios (if used), cardamom powder, ghee (if used).",
    allergens:
      "Contains: Almonds, walnuts and pistachios if used (tree nuts). Also contains milk if ghee is used.",
    verificationNote:
      "Confirm actual finished moisture and shelf life if figs are soaked during preparation.",
  },
  {
    id: 3,
    isCoreFive: true,
    title: "COCONUT COMFORT",
    subtitle: "Coconut, Cashew & Date Laddu",
    accentHex: "#0F766E",
    accentName: "Teal / Cream",
    image: "/products/kas-coconut-cashew-date.jpg",
    ingredients:
      "Dates, cashews, desiccated coconut, almonds, cardamom powder, ghee (if used).",
    allergens:
      "Contains: Cashews and almonds (tree nuts). Also contains milk if ghee is used.",
    verificationNote:
      "Include coating coconut and any cashew garnish in total declared ingredient weights.",
  },
  {
    id: 4,
    isCoreFive: true,
    title: "SEED & NUT BALANCE",
    subtitle: "Nut & Seed Nourishment Laddu",
    accentHex: "#6B21A8",
    accentName: "Plum / Muted Gold",
    image: "/products/kas-nut-seed-nourishment.jpg",
    ingredients:
      "Dates, almonds, walnuts, pumpkin seeds, sunflower seeds, sesame seeds, ground flaxseed, cardamom powder (if used).",
    allergens:
      "Contains: Almonds and walnuts (tree nuts), and sesame seeds.",
    verificationNote:
      "Declare cardamom and finishing seeds only if used in the final batch formulation.",
  },
  {
    id: 5,
    isCoreFive: true,
    title: "CHOCOLATE RAGI DELIGHT",
    subtitle: "Dark Chocolate / Cocoa Ragi Laddu - Unique Recipe",
    accentHex: "#5C3A21",
    accentName: "Chocolate Brown / Copper",
    image: "/products/kas-dark-chocolate-cocoa-ragi.jpg",
    ingredients:
      "Finger millet flour (ragi), desi ghee, dates, dark chocolate chips, almonds and cashews, cocoa powder, peanut butter (if used), sea salt, coffee powder.",
    allergens:
      "Contains: Milk (ghee and potentially chocolate), almonds and cashews (tree nuts); peanuts if peanut butter is used. Check supplier labels for soy/milk.",
    verificationNote:
      "Verify sub-ingredients of chocolate chips and peanut butter; validate shelf life before printing.",
  },
];

export default function LabelsMasterPage() {
  const visibleVarieties = VARIETIES;

  return (
    <div className="min-h-screen bg-[#FAF5EB] py-10 px-4 sm:px-6 lg:px-8 print:bg-white print:p-0">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Controls Header (Hidden when printing) */}
        <div className="bg-white rounded-3xl border border-[#E3D7C1] p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 print:hidden">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-800 bg-amber-100/80 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-amber-700" />
              <span>Uniform Packaging Label Master • 250 g Retail Pack</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1C3D2B]">
              {BRAND_CONFIG.name} — Front &amp; Back Label System
            </h1>
            <p className="text-xs sm:text-sm text-[#5C4D3D] max-w-2xl">
              Unified cream-and-gold design system with <strong>Fresh Daily</strong> badge,{" "}
              <strong>Net Qty 250 g</strong>, <strong>MRP ₹750.00</strong> (₹3,000/kg), and{" "}
              <strong>FSSAI {BRAND_CONFIG.fssai.regNo}</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#B45309] via-[#C28833] to-[#92400E] hover:opacity-95 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>

        {/* Label Pairs */}
        <div className="space-y-10 print:space-y-8">
          {visibleVarieties.map((item) => (
            <section
              key={item.id}
              className="bg-white rounded-3xl border border-[#E3D7C1] p-5 sm:p-8 shadow-md break-inside-avoid print:shadow-none print:border-[#C28833]/50"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-[#EFE8D8]">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-[#1C3D2B] text-white text-xs font-bold flex items-center justify-center">
                    {item.id}
                  </span>
                  <h2 className="font-serif font-bold text-lg text-[#1C3D2B]">
                    {item.title} — {item.subtitle}
                  </h2>
                </div>
                <span className="text-[11px] font-semibold text-[#7C6A53] bg-[#FAF5EB] px-3 py-1 rounded-full border border-[#E3D7C1]">
                  Accent: {item.accentName}
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                {/* FRONT LABEL */}
                <div
                  className="relative rounded-2xl bg-[#FAF5EB] border-2 border-[#C28833] p-6 flex flex-col justify-between shadow-inner overflow-hidden"
                  style={{ borderTopWidth: "8px", borderTopColor: item.accentHex }}
                >
                  {/* Top Bar: Logo + Veg Symbol + Fresh Daily */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#FAF5EB] border border-[#C28833]/50 shrink-0 shadow-xs">
                        <img
                          src="/kas-logo.jpg"
                          alt="KAS Nourish & Nurture Foods"
                          className="w-full h-full object-cover scale-125"
                        />
                      </div>
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1C3D2B]">
                          KAS Nourish &amp; Nurture Foods
                        </div>
                        <div className="text-[11px] font-serif font-semibold text-[#92400E]">
                          DR. KAS&apos;S HOMEMADE LADDU COLLECTION
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      {/* Prescribed Green Vegetarian Symbol */}
                      <span
                        className="w-5 h-5 rounded-[3px] border-2 border-emerald-700 flex items-center justify-center bg-white"
                        title="100% Vegetarian"
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-700" />
                      </span>
                      <span className="inline-flex items-center gap-1 bg-[#1C3D2B] text-[#F5E6B8] text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                        Fresh Daily
                      </span>
                    </div>
                  </div>

                  {/* Center Product Photo & Title */}
                  <div className="my-5 flex flex-col items-center text-center space-y-3">
                    <div className="w-44 h-44 rounded-full overflow-hidden border-4 border-[#C28833]/60 shadow-md bg-white">
                      <img
                        src={item.image}
                        alt={item.subtitle}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="space-y-1">
                      <div
                        className="text-xl sm:text-2xl font-serif font-bold tracking-wide"
                        style={{ color: item.accentHex }}
                      >
                        {item.title}
                      </div>
                      <div className="text-sm font-semibold text-[#2D261E]">
                        {item.subtitle}
                      </div>
                      <div className="text-xs italic text-[#5C4D3D] pt-0.5">
                        &ldquo;{BRAND_CONFIG.tagline}&rdquo;
                      </div>
                    </div>
                  </div>

                  {/* Bottom Retail Declarations */}
                  <div className="pt-4 border-t border-[#C28833]/40 flex flex-wrap items-center justify-between gap-2 text-xs text-[#1C3D2B]">
                    <div>
                      <span className="font-bold uppercase tracking-wider">NET QUANTITY:</span>{" "}
                      <strong className="text-sm">250 g</strong>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">MRP: ₹750.00 <span className="font-normal text-[10px]">(Incl. of all taxes)</span></div>
                      <div className="text-[10px] text-[#5C4D3D]">Unit Sale Price: ₹3,000/kg</div>
                    </div>
                  </div>
                </div>

                {/* BACK LABEL */}
                <div className="rounded-2xl bg-[#FFFCF5] border border-[#D4B475] p-6 flex flex-col justify-between text-[11px] text-[#2D261E] space-y-3 leading-relaxed">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between border-b border-[#EFE8D8] pb-2">
                      <span className="font-serif font-bold text-sm text-[#1C3D2B]">
                        {item.title} — {item.subtitle}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-[#FAF5EB] border border-[#E3D7C1] px-2 py-0.5 rounded">
                        Back Panel Draft
                      </span>
                    </div>

                    <p>
                      <strong className="text-[#1C3D2B]">Ingredients:</strong> {item.ingredients}
                    </p>

                    <p className="bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                      <strong className="text-amber-950">Allergen Declaration:</strong> {item.allergens}
                    </p>

                    {/* Nutrition Information Table */}
                    <div className="border border-[#D4B475]/60 rounded-xl overflow-hidden">
                      <div className="bg-[#1C3D2B] text-[#FFFDF8] px-3 py-1 font-bold text-[10px] uppercase tracking-wider flex justify-between">
                        <span>Nutrition Information (Per 100 g)</span>
                        <span>Serving Size: [__] g | Servings/Pack: [__]</span>
                      </div>
                      <div className="grid grid-cols-3 gap-x-3 gap-y-1 p-2.5 text-[10px] bg-white">
                        <div>Energy: <strong>[___]</strong> kcal</div>
                        <div>Protein: <strong>[___]</strong> g</div>
                        <div>Carbohydrate: <strong>[___]</strong> g</div>
                        <div>Total Sugars: <strong>[___]</strong> g</div>
                        <div>Added Sugars: <strong>[___]</strong> g</div>
                        <div>Total Fat: <strong>[___]</strong> g</div>
                        <div>Saturated Fat: <strong>[___]</strong> g</div>
                        <div>Trans Fat: <strong>[___]</strong> g</div>
                        <div>Sodium: <strong>[___]</strong> mg</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10px] bg-[#FAF5EB] p-2.5 rounded-xl border border-[#E3D7C1]">
                      <div><strong>Mfg./Packed on:</strong> [DD/MM/YYYY]</div>
                      <div><strong>Use By / Best Before:</strong> [DD/MM/YYYY]</div>
                      <div><strong>Batch / Lot No.:</strong> [__________]</div>
                      <div><strong>Storage:</strong> [Validated condition]</div>
                    </div>

                    <div className="space-y-1 text-[10.5px]">
                      <p>
                        <strong>Net Quantity:</strong> 250 g &nbsp;|&nbsp; <strong>MRP:</strong> ₹750.00 (Incl. of all taxes) &nbsp;|&nbsp; <strong>Unit Sale Price:</strong> ₹3,000/kg
                      </p>
                      <p>
                        <strong>Manufactured &amp; Marketed by:</strong> {BRAND_CONFIG.name}, {BRAND_CONFIG.address.full}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#1C3D2B] shrink-0" />
                        <span>
                          <strong>FSSAI Lic. No.:</strong> {BRAND_CONFIG.fssai.regNo} &nbsp;|&nbsp;{" "}
                          <strong>Country of Origin:</strong> India
                        </span>
                      </p>
                      <p>
                        <strong>Customer Care:</strong> {BRAND_CONFIG.contact.whatsappDisplay} &nbsp;|&nbsp; {BRAND_CONFIG.contact.email}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#EFE8D8] space-y-1 text-[10px] text-[#5C4D3D]">
                    <p>
                      <strong>Product Note:</strong> A food product intended to be enjoyed as part of a varied, balanced diet. Not represented as a treatment for any medical condition.
                    </p>
                    <p className="flex items-start gap-1 text-emerald-900">
                      <CheckCircle2 className="w-3 h-3 shrink-0 mt-0.5" />
                      <span><strong>Batch Sign-off:</strong> {item.verificationNote}</span>
                    </p>
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
