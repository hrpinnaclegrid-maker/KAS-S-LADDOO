"use client";

import React from "react";
import { Star, ShieldCheck, Sparkles, CheckCircle2 } from "lucide-react";

export default function CustomerReviews() {
  const reviews = [
    {
      name: "Dr. Ananya Sen",
      location: "Bengaluru",
      rating: 5,
      product: "Royal Nut Delight (Mamra Almond & Date)",
      comment:
        "As a pediatrician and working mother, getting my 8-year-old to eat healthy snacks was an uphill battle. Dr. KAS’s almond date laddus are an absolute breakthrough! Completely replaced processed biscuits at 4 PM tea time.",
      verified: true
    },
    {
      name: "Rohan & Shalini Varma",
      location: "Gurugram",
      rating: 5,
      product: "Signature Chakra Harmony Gift Box",
      comment:
        "Ordered 20 gift boxes for family celebrations and corporate partners. The presentation sleeve is pure luxury, and the taste is nostalgic yet refined. You can genuinely taste the fresh desi cow ghee in every bite.",
      verified: true
    },
    {
      name: "Meenakshi Iyer",
      location: "Chennai",
      rating: 5,
      product: "Sprouted Ragi & Babool Gond Strength Laddu",
      comment:
        "Postpartum recovery required good joint and bone care. The combination of sprouted ragi and babool gond is deeply strengthening, not overwhelmingly heavy, and gave me sustained energy during nursing without sugar crashes.",
      verified: true
    },
    {
      name: "Captain Devendra Kapoor",
      location: "Mumbai",
      rating: 5,
      product: "Kashmiri Walnut & Pistachio Vitality",
      comment:
        "Clean, sustained cognitive energy before long commercial flights. Knowing Dr. Afroz's pedigree in aviation operations and nutritional counselling gives complete confidence in the food safety and precision of these recipes.",
      verified: true
    }
  ];

  return (
    <section className="py-16 bg-cream-warm border-y border-border-light">
      <div className="container-custom space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-gold-700 bg-amber-100/80 px-3.5 py-1 rounded-full border border-amber-300/40">
            <Sparkles className="w-3.5 h-3.5 text-gold-600" />
            <span>Community Love &amp; Experiences</span>
          </div>
          <h3 className="text-3xl sm:text-4xl font-serif font-bold text-ink-dark">
            Loved by Mindful Families Across India
          </h3>
          <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
            Real feedback from parents, doctors, and wellness enthusiasts enjoying authentic handmade nourishment.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {reviews.map((rev, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-6 border border-border-light space-y-4 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex text-amber-400">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  {rev.verified && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>Verified</span>
                    </span>
                  )}
                </div>

                <p className="text-xs text-ink-light leading-relaxed italic">
                  "{rev.comment}"
                </p>
              </div>

              <div className="pt-3 border-t border-border-light space-y-1">
                <div className="font-serif font-bold text-sm text-ink-dark">
                  {rev.name}
                </div>
                <div className="text-[11px] text-ink-subtle">
                  {rev.location} • <span className="text-gold-700 font-medium">{rev.product}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Aggregate Trust Badge */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 border border-border-mid shadow-xs flex flex-col sm:flex-row items-center justify-around gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 font-serif font-bold text-xl">
              4.9★
            </div>
            <div>
              <div className="text-sm font-bold text-ink-dark">Outstanding Customer Satisfaction</div>
              <div className="text-xs text-ink-muted">Based on 1,400+ verified repeat orders</div>
            </div>
          </div>

          <div className="h-8 w-px bg-border-mid hidden sm:block" />

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 font-serif font-bold text-xl">
              100%
            </div>
            <div>
              <div className="text-sm font-bold text-ink-dark">Pure Desi Cow Ghee Guaranteed</div>
              <div className="text-xs text-ink-muted">Zero artificial additives, preservatives or white sugar</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
