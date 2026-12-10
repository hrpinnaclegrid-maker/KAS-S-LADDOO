"use client";

import React from "react";
import { Sparkles, Heart, ShieldAlert, ShieldCheck, Phone, Mail, MapPin } from "lucide-react";

interface FooterProps {
  onOpenTrackOrder: () => void;
  onOpenConsultation: () => void;
  onOpenAdmin: () => void;
}

export default function Footer({
  onOpenTrackOrder,
  onOpenConsultation,
  onOpenAdmin
}: FooterProps) {
  return (
    <footer className="bg-[#1C3D2B] text-[#FAF5EB] pt-16 pb-12 border-t border-[#163324]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Brand Promise Banner */}

        {/* Brand Promise Banner */}

        {/* Brand Promise Banner */}
        <div className="bg-[#244C37] rounded-3xl p-6 sm:p-10 border border-[#C9A646]/40 space-y-5">

          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-widest">
            <Sparkles
              className="w-4 h-4 shrink-0"
              style={{ color: "#FFD36B" }}
            />
            <span style={{ color: "#FFD36B" }}>
              Our Brand Promise
            </span>
          </div>

          <h3
            className="font-serif font-bold text-2xl sm:text-3xl"
            style={{ color: "#F5D477" }}
          >
            DR. KAS’S — HEALING MIND, BODY &amp; SOUL
          </h3>

          <p
            className="text-sm sm:text-base leading-relaxed max-w-4xl"
            style={{ color: "#F2DCA5" }}
          >
            “At Dr. KAS’S, we bring together thoughtfully selected ingredients—including dry fruits and
            millets in selected recipes—the pleasure of satisfying taste, and a passion for holistic well-being.
            We believe that caring for ourselves can begin with small, everyday choices, and that wholesome
            food can make those choices more enjoyable.”
          </p>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span style={{ color: "#FFD36B" }}>
              Wholesome Goodness. Mindful Nutrition. A Healthier Choice for Every Generation.
            </span>

            <span style={{ color: "#C9A646" }}>•</span>

            <span style={{ color: "#F5D477" }}>
              Made to Delight
            </span>
          </div>

        </div>



        {/* 4 Columns Navigation */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 text-sm">
          {/* Brand Info */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-full overflow-hidden bg-[#FAF5EB] border border-amber-200/50 shrink-0">
                <img
                  src="/kas-logo.jpg"
                  alt="KAS Nourish & Nurture Foods — Healing Mind, Body & Soul"
                  className="w-full h-full object-cover scale-125"
                />
              </div>
              <div>
                <span className="font-serif font-bold text-lg text-white block">DR. KAS’S</span>
                <span className="text-[11px] text-[#A4BEAF] uppercase tracking-wider block">
                  Homemade Laddu Collection
                </span>
              </div>
            </div>
            <p className="text-xs text-[#BED2C6] leading-relaxed max-w-sm">
              Founded by <strong>Dr. Khan Afroz Shams</strong> (Ph.D. Organizational Psychology, Certified Nutritional Counsellor).
              Crafting traditional dry fruits and millet laddus that celebrate flavor, nourishment, and inner harmony.
            </p>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3 text-xs">
            <span className="font-bold text-amber-300 uppercase tracking-widest block">
              Explore
            </span>
            <ul className="space-y-2 text-[#D2E2D8]">
              <li><a href="#products" className="hover:text-amber-300 transition-colors">Laddu Collection</a></li>
              <li><a href="#philosophy" className="hover:text-amber-300 transition-colors">Our Philosophy</a></li>
              <li><a href="#generational" className="hover:text-amber-300 transition-colors">Generational Guide</a></li>
              <li><a href="#founder" className="hover:text-amber-300 transition-colors">Meet Dr. Afroz</a></li>
            </ul>
          </div>

          {/* Services & Support */}
          <div className="lg:col-span-2 space-y-3 text-xs">
            <span className="font-bold text-amber-300 uppercase tracking-widest block">
              Services
            </span>
            <ul className="space-y-2 text-[#D2E2D8]">
              <li>
                <button onClick={onOpenConsultation} className="hover:text-amber-300 transition-colors text-left">
                  Diet Consultation
                </button>
              </li>
              <li>
                <button onClick={onOpenTrackOrder} className="hover:text-amber-300 transition-colors text-left">
                  Track Your Order
                </button>
              </li>
              <li>
                <button onClick={onOpenAdmin} className="hover:text-amber-300 transition-colors text-left">
                  Kitchen Portal (Admin)
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & Dispatch Location */}
          <div className="lg:col-span-3 space-y-3 text-xs text-[#D2E2D8]">
            <span className="font-bold text-amber-300 uppercase tracking-widest block">
              Kitchen & Contact
            </span>
            <p className="flex items-start space-x-2">
              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>
                KAS Nourish &amp; Nurture Foods, D 603 Ranjit Vihar -1, Plot No. 15, Sector 22, Dwarka, Palam, South West, Delhi - 110077
              </span>
            </p>
            <p className="flex items-start space-x-2">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>
                FSSAI Reg. No.: <strong className="text-white">23326011007341</strong>
              </span>
            </p>
            <p className="flex items-center space-x-2">
              <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>orders@drkasladdus.com</span>
            </p>
            <p className="flex items-center space-x-2">
              <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Direct WhatsApp Kitchen Desk</span>
            </p>
          </div>
        </div>

        {/* Product and Health-Claim Note (Statutory & Ethical Compliance) */}
        <div className="bg-[#163324] p-5 rounded-2xl border border-[#214733] space-y-2 text-[11px] text-[#A6C0B2] leading-relaxed">
          <div className="flex items-center space-x-2 text-amber-300 font-bold uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <span>Product and Health-Claim Note</span>
          </div>
          <p>
            The nutritional contribution of each laddu depends on the actual ingredients, recipe, portion size,
            and preparation method. Before using this profile on packaging or in advertising, verify any use
            of the term “organic” against applicable certification and labelling requirements, disclose allergens
            as required, and ensure nutrition claims are supported by the product’s composition. These general
            statements are not intended to diagnose, treat, or prevent disease. People with specific dietary
            needs should seek appropriate advice from a qualified healthcare professional.
          </p>
        </div>

        {/* Copyright */}
        <div className="pt-6 border-t border-[#265039] flex flex-col sm:flex-row items-center justify-between text-xs text-[#8BA897] gap-3">
          <div>
            © 2026 DR. KAS’S Homemade Laddu Collection. All rights reserved.
          </div>
          <div className="flex items-center space-x-1 text-[11px]">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
            <span>for Mindful Nutrition & Holistic Living.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
