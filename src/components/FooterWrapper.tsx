"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, Heart, ShieldAlert, ShieldCheck, Mail, MapPin, MessageCircle } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";

export default function FooterWrapper() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }
  return (
    <footer className="bg-forest text-[#FFFDF8] pt-16 pb-20 lg:pb-12 border-t border-forest-deep" role="contentinfo">
      <div className="container-custom space-y-12">
        {/* Brand Promise Banner */}
        <div className="bg-forest-light rounded-2xl p-6 sm:p-10 border border-forest-muted space-y-4">
          <div className="flex items-center gap-2 text-gold-300 text-xs font-bold uppercase tracking-widest">
            <Sparkles className="w-4 h-4 text-gold-400" aria-hidden="true" />
            <span>Our Brand Promise</span>
          </div>
          <h3 className="font-serif font-bold text-2xl sm:text-3xl text-white">
            KAS Nourish &amp; Nurture Foods — Healing Mind, Body &amp; Soul
          </h3>
          <p className="text-[#E5EFE8] text-sm sm:text-base leading-relaxed max-w-4xl">
            "At KAS Nourish &amp; Nurture Foods, we bring together thoughtfully selected ingredients—including rich dry fruits,
            sprouted millets, and ancient seeds—the pleasure of satisfying taste, and a passion for holistic well-being.
            We believe that caring for ourselves begins with small, everyday mindful choices, and that honest, wholesome food makes those choices deeply joyous."
          </p>
          <div className="text-xs font-semibold text-gold-300 flex flex-wrap items-center gap-2">
            <span>Wholesome Goodness.</span>
            <span>•</span>
            <span>Mindful Nutrition.</span>
            <span>•</span>
            <span>A Healthier Choice for Every Generation.</span>
          </div>
        </div>

        {/* Multipage Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 text-sm">
          {/* Brand Info */}
          <div className="lg:col-span-5 space-y-4">
            <Link href="/" className="flex items-center gap-3.5 group">
              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#FAF5EB] shadow-md border border-gold-300/50 shrink-0 group-hover:scale-105 transition-transform duration-300">
                <img
                  src="/kas-logo.jpg"
                  alt="KAS Nourish & Nurture Foods — Healing Mind, Body & Soul"
                  className="w-full h-full object-cover scale-125"
                />
              </div>
              <div>
                <span className="font-serif font-bold text-xl text-white block leading-tight">KAS</span>
                <span className="text-[10px] text-gold-300 uppercase tracking-widest block font-bold">
                  Nourish &amp; Nurture Foods
                </span>
                <span className="text-[10px] text-[#A4BEAF] italic block">
                  By Dr. Khan Afroz Shams
                </span>
              </div>
            </Link>
            <p className="text-xs text-[#DDE9E0] leading-relaxed max-w-sm">
              Founded by <strong>Dr. Khan Afroz Shams</strong> (Ph.D. Organizational Psychology, Certified Nutritional Counsellor).
              Crafting traditional dry fruits, sprouted millets, and ancient seeds that celebrate flavor, nourishment, and inner harmony.
            </p>
          </div>

          {/* Core Navigation */}
          <div className="lg:col-span-2 space-y-3 text-xs">
            <span className="font-bold text-gold-300 uppercase tracking-widest block">
              Pages
            </span>
            <ul className="space-y-2 text-[#DDE9E0]">
              <li><Link href="/" className="hover:text-gold-300 transition-colors">Home Experience</Link></li>
              <li><Link href="/shop" className="hover:text-gold-300 transition-colors">Shop Laddus</Link></li>
              <li><Link href="/philosophy" className="hover:text-gold-300 transition-colors">Mind, Body &amp; Soul</Link></li>
              <li><Link href="/generational-guide" className="hover:text-gold-300 transition-colors">Generational Guide</Link></li>
              <li><Link href="/founder" className="hover:text-gold-300 transition-colors">Meet Dr. Afroz</Link></li>
            </ul>
          </div>

          {/* Direct Services */}
          <div className="lg:col-span-2 space-y-3 text-xs">
            <span className="font-bold text-gold-300 uppercase tracking-widest block">
              Concierge
            </span>
            <ul className="space-y-2 text-[#DDE9E0]">
              <li><Link href="/consult" className="hover:text-gold-300 transition-colors">Dietary Consultation</Link></li>
              <li><Link href="/track" className="hover:text-gold-300 transition-colors">Track Your Order</Link></li>
              <li><Link href="/cart" className="hover:text-gold-300 transition-colors">Shopping Bag</Link></li>
              <li><Link href="/admin" className="hover:text-gold-300 transition-colors">Kitchen Admin Suite</Link></li>
            </ul>
          </div>

          {/* Kitchen Location */}
          <div className="lg:col-span-3 space-y-3 text-xs text-[#DDE9E0]">
            <span className="font-bold text-gold-300 uppercase tracking-widest block">
              Kitchen &amp; Contact
            </span>
            <p className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-gold-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {BRAND_CONFIG.name}, {BRAND_CONFIG.address.full}
              </span>
            </p>
            <p className="flex items-start gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-gold-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                FSSAI Reg. No.: <strong className="text-white">{BRAND_CONFIG.fssai.regNo}</strong>
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-gold-400 shrink-0" aria-hidden="true" />
              <a
                href={`mailto:${BRAND_CONFIG.contact.email}`}
                className="hover:text-gold-300 transition-colors underline-offset-4 hover:underline"
              >
                {BRAND_CONFIG.contact.email}
              </a>
            </p>
            <p className="flex items-center gap-2">
              <MessageCircle className="w-3.5 h-3.5 text-gold-400 shrink-0" aria-hidden="true" />
              <a
                href={BRAND_CONFIG.contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gold-300 transition-colors underline-offset-4 hover:underline"
              >
                WhatsApp Concierge: {BRAND_CONFIG.contact.whatsappDisplay}
              </a>
            </p>
          </div>
        </div>

        {/* Quality & Regulatory Trust Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-forest-light/60 px-5 py-3.5 rounded-2xl border border-forest-muted text-xs text-[#E5EFE8]">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            <span className="inline-flex items-center gap-2 font-semibold text-emerald-200">
              <span className="w-3.5 h-3.5 rounded-[3px] border border-emerald-400 flex items-center justify-center bg-white shrink-0" aria-hidden="true">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
              </span>
              100% Vegetarian
            </span>
            <span className="hidden sm:inline text-forest-muted">|</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-gold-200">
              <ShieldCheck className="w-4 h-4 text-gold-400 shrink-0" aria-hidden="true" />
              FSSAI Reg. No. {BRAND_CONFIG.fssai.regNo}
            </span>
            <span className="hidden md:inline text-forest-muted">|</span>
            <span className="hidden md:inline text-[#DDE9E0]">
              {BRAND_CONFIG.fssai.kindOfBusiness}
            </span>
          </div>
          <div className="text-[11px] font-medium text-gold-300">
            Pure Desi Cow Ghee • Zero Refined Sugar
          </div>
        </div>

        {/* Product and Health-Claim Note (Compliant disclosure) */}
        <div className="bg-forest-deep p-5 rounded-2xl border border-forest-muted space-y-2 text-[11px] text-[#DDE9E0] leading-relaxed">
          <div className="flex items-center gap-2 text-gold-300 font-bold uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4 text-gold-400" aria-hidden="true" />
            <span>Product &amp; Dietary Disclosure</span>
          </div>
          <p>
            The nutritional contribution of each laddu depends on the actual ingredients, recipe, portion size,
            and preparation method. We use authentic desi cow ghee, premium nuts, and naturally sweet fruits like Arabian dates and sun-dried figs with zero refined sugar.
            These statements are intended for general dietary awareness and are not intended to diagnose, treat, cure, or prevent any medical condition.
            Individuals with specific allergies or medical considerations should consult their physician.
          </p>
        </div>

        {/* Copyright */}
        <div className="pt-6 border-t border-forest-muted flex flex-col sm:flex-row items-center justify-between text-xs text-[#B9CDBF] gap-3">
          <div>
            © 2026 {BRAND_CONFIG.name}. All rights reserved. Founded by {BRAND_CONFIG.founder}. | FSSAI Reg. No.: {BRAND_CONFIG.fssai.regNo}
          </div>
          <div className="flex items-center gap-1.5 text-[11px]">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" aria-hidden="true" />
            <span>for Mindful Nutrition &amp; Holistic Living.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
