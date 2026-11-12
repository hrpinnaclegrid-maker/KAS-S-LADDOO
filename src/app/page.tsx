"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Sparkles,
  ArrowRight,
  Check,
  Star,
  Zap,
  Gift,
  ShieldCheck,
  Plus,
  Minus,
  Heart,
  Truck,
  Brain,
  Baby,
  Users,
  Award,
  ChevronRight,
} from "lucide-react";
import { initialProducts } from "@/data/initialData";
import { useCart } from "@/context/CartContext";
import CustomerReviews from "@/components/CustomerReviews";
import ProductCard from "@/components/ProductCard";
import confetti from "canvas-confetti";

const cravings = [
  { id: "royal-nut", emoji: "👑", name: "Royal Nut Crunch", tag: "Dates & Mamra Almonds", productId: "kas-dryfruit-almond-date" },
  { id: "anjeer", emoji: "🌰", name: "Anjeer & Walnut", tag: "Natural Plant Iron", productId: "kas-dryfruit-cashew-anjeer" },
  { id: "ragi-gond", emoji: "🌾", name: "Sprouted Ragi & Gond", tag: "Bone Calcium Power", productId: "kas-millet-ragi-gond" },
  { id: "winter", emoji: "❄️", name: "Winter Ginger & Til", tag: "Seasonal Warmth", productId: "kas-seasonal-winter-ginger-walnut" },
  { id: "summer", emoji: "🥥", name: "Coconut & Lime Bite", tag: "Tropical Refresh", productId: "kas-seasonal-summer-coconut-lime" },
  { id: "gift-trio", emoji: "🎁", name: "Luxury Gift Box", tag: "12-Piece Assorted Set", productId: "kas-gift-chakra-harmony-trio" },
];

const liveAlerts = [
  { name: "Pooja M.", city: "Bengaluru", item: "Royal Nut Delight", time: "4m ago" },
  { name: "Vikram S.", city: "Mumbai", item: "Chakra Harmony Gift Box", time: "11m ago" },
  { name: "Sunita D.", city: "New Delhi", item: "Sprouted Ragi & Babool Gond", time: "22m ago" },
  { name: "Rahul V.", city: "Pune", item: "Winter Ginger & Sesame Bite", time: "31m ago" },
  { name: "Ananya R.", city: "Hyderabad", item: "Kashmiri Walnut & Pista", time: "45m ago" },
];

const categories = [
  { id: "all", label: "All Collections" },
  { id: "zero-sugar", label: "Zero Added Sugar" },
  { id: "millets", label: "Sprouted Millets" },
  { id: "seasonal", label: "Seasonal Bites" },
  { id: "gifts", label: "Luxury Gift Boxes" },
] as const;

export default function HomePage() {
  const { addToCart } = useCart();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [selectedCraving, setSelectedCraving] = useState<string>("royal-nut");
  const [heroQuantity, setHeroQuantity] = useState(1);
  const [heroAdded, setHeroAdded] = useState(false);
  const [cravingAdded, setCravingAdded] = useState(false);
  const [liveAlertIndex, setLiveAlertIndex] = useState(0);
  const [productsList, setProductsList] = useState(initialProducts);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.products) && data.products.length > 0) {
          setProductsList(data.products);
        }
      })
      .catch((err) => console.error("Error fetching homepage products:", err));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveAlertIndex((prev) => (prev + 1) % liveAlerts.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.75 },
        colors: ["#D4AF37", "#10B981", "#B45309", "#F59E0B"],
      });
    } catch {
      // ignore
    }
  };

  const handleHeroAdd = () => {
    const heroProduct = productsList[0] || initialProducts[0];
    if (!heroProduct.inStock) {
      alert(`"${heroProduct.name}" is currently unavailable.`);
      return;
    }
    addToCart(heroProduct, heroQuantity);
    triggerConfetti();
    setHeroAdded(true);
    setTimeout(() => setHeroAdded(false), 2000);
  };

  const matchedCravingProduct = productsList.find(
    (p) => p.id === cravings.find((c) => c.id === selectedCraving)?.productId
  ) || productsList[0] || initialProducts[0];

  const handleCravingAdd = () => {
    if (!matchedCravingProduct.inStock) {
      alert(`"${matchedCravingProduct.name}" is currently unavailable.`);
      return;
    }
    addToCart(matchedCravingProduct, 1);
    triggerConfetti();
    setCravingAdded(true);
    setTimeout(() => setCravingAdded(false), 2000);
  };

  const displayProducts = productsList.filter((p) => {
    if (activeCategory === "all") return true;
    if (activeCategory === "zero-sugar")
      return (
        p.badges.includes("Zero Refined Sugar") ||
        p.badges.includes("No Refined Sugar") ||
        p.nutrition.sweetenerType.includes("Zero")
      );
    if (activeCategory === "millets") return p.category === "millets";
    if (activeCategory === "seasonal") return p.category === "seasonal";
    if (activeCategory === "gifts") return p.category === "gift-boxes";
    return true;
  });

  return (
    <div className="flex flex-col w-full pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-cream-warm py-14 sm:py-20 lg:py-24 border-b border-border-light">
        <div className="absolute top-0 right-10 w-96 h-96 bg-gold-300/15 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />

        <div className="container-custom relative z-10">
          {/* Live Order Social Proof Pill */}
          <div className="mb-6 flex justify-center lg:justify-start animate-fade-in-up">
            <div
              key={liveAlertIndex}
              className="inline-flex items-center gap-2 bg-white/95 backdrop-blur-xs px-4 py-1.5 rounded-full border border-gold-300/60 text-xs shadow-xs animate-fade-in"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
              <span className="font-bold text-forest-700">{liveAlerts[liveAlertIndex].name}</span>
              <span className="text-ink-light">from {liveAlerts[liveAlertIndex].city} ordered</span>
              <span className="font-bold text-gold-700">{liveAlerts[liveAlertIndex].item}</span>
              <span className="text-ink-subtle text-[10px] hidden sm:inline">• {liveAlerts[liveAlertIndex].time}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left: Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-emerald-50/90 border border-emerald-300/80 px-4 py-1.5 rounded-full text-xs font-bold text-emerald-900 shadow-xs flex-wrap justify-center lg:justify-start">
                <span className="w-3.5 h-3.5 rounded-[3px] border border-emerald-600 flex items-center justify-center bg-white shrink-0" aria-hidden="true">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                </span>
                <span className="text-emerald-800">100% Vegetarian</span>
                <span className="text-emerald-400">•</span>
                <span>100% Homemade</span>
                <span className="text-emerald-400">•</span>
                <span>Desi Cow Ghee</span>
                <span className="text-emerald-400">•</span>
                <span>Zero Refined Sugar</span>
              </div>

              <div className="space-y-3">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-ink-dark leading-[1.08] tracking-tight">
                  Handcrafted Indian Luxury.{" "}
                  <span className="bg-gradient-to-r from-[#B45309] via-[#D97706] to-[#C28833] bg-clip-text text-transparent">
                    Nourishment for Mind, Body &amp; Soul.
                  </span>
                </h1>
                <p className="text-xl sm:text-2xl font-serif text-forest-700 font-medium">
                  Small-batch artisanal laddus rolled with Mamra almonds, Arabian dates, sprouted millets, and pure cow ghee.
                </p>
              </div>

              <p className="text-ink-light text-base sm:text-lg leading-relaxed max-w-xl mx-auto lg:mx-0">
                Formulated by <strong>Dr. Khan Afroz Shams</strong>, blending nutritional psychology with timeless Ayurvedic wisdom. Zero refined sugar, zero preservatives, rolled fresh daily for your family.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  href="/shop"
                  className="cta-primary w-full sm:w-auto px-8 py-4 text-base"
                >
                  <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                  <span>Shop Fresh Morning Batch</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <a
                  href="#flavor-selector"
                  className="cta-secondary w-full sm:w-auto px-6 py-4 text-base"
                >
                  <Zap className="w-4 h-4 text-amber-500" aria-hidden="true" />
                  <span>Pick Your Craving</span>
                </a>
              </div>

              {/* Trust Badges */}
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs font-semibold text-ink-muted">
                <div className="flex items-center gap-1.5 text-amber-500">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                    ))}
                  </div>
                  <span className="font-bold text-ink-dark">4.9★</span>
                  <span className="text-ink-muted">(1,400+ Families)</span>
                </div>
                <span aria-hidden="true">•</span>
                <span className="text-emerald-700 font-bold">100% Desi Cow Ghee</span>
                <span aria-hidden="true">•</span>
                <span className="text-emerald-700 font-bold">Pan-India Express Dispatch</span>
              </div>
            </div>

            {/* Right: Flagship Product Feature Card */}
            <div className="lg:col-span-5">
              <div className="bg-white/95 backdrop-blur-xs rounded-3xl p-6 sm:p-7 shadow-2xl border-2 border-gold-300/40 space-y-4">
                <div className="flex items-center justify-between border-b border-border-light pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
                    <span className="text-xs font-bold text-forest-700 uppercase tracking-wider">
                      Rolled Fresh This Morning
                    </span>
                  </div>
                  <span className="text-[10px] font-bold bg-forest text-gold-200 px-3 py-1 rounded-full flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-gold-300" />
                    <span>Bestseller #1</span>
                  </span>
                </div>

                <div className="bg-cream-warm rounded-2xl overflow-hidden border border-border-mid space-y-3">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-warm">
                    <img
                      src="/products/kas-dryfruit-almond-date.jpg"
                      alt="Royal Nut Delight Laddu"
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 flex gap-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-950 bg-white/95 backdrop-blur-xs px-2.5 py-0.5 rounded-full shadow-xs">
                        Dry Fruits Collection
                      </span>
                    </div>
                  </div>

                  <div className="p-4 pt-1 space-y-2">
                    <h3 className="font-serif font-bold text-xl text-ink-dark">
                      Royal Nut Delight Laddu
                    </h3>
                    <p className="text-xs text-forest-700 font-semibold">
                      Royal Kimia Date, California Mamra Almond &amp; Iranian Pistachio
                    </p>
                    <p className="text-xs text-ink-muted leading-relaxed">
                      Zero refined white sugar. Hand-roasted Mamra almonds and Arabian dates bound in pure desi cow ghee.
                    </p>

                    <div className="flex items-center justify-between pt-3 border-t border-border-mid">
                      <div>
                        <span className="text-[10px] text-ink-subtle font-bold block uppercase tracking-wider">
                          Box of 10-12 (400g)
                        </span>
                        <span className="font-serif font-bold text-2xl text-gold-600">₹520</span>
                      </div>

                      {/* Quantity Stepper & Add */}
                      <div className="flex items-center gap-2">
                        <div className="flex items-center bg-white border border-border-mid rounded-xl overflow-hidden shadow-xs">
                          <button
                            onClick={() => setHeroQuantity(Math.max(1, heroQuantity - 1))}
                            className="px-2.5 py-1.5 text-xs font-bold text-ink-muted hover:text-ink-dark hover:bg-surface-warm transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-xs font-bold w-6 text-center">{heroQuantity}</span>
                          <button
                            onClick={() => setHeroQuantity(heroQuantity + 1)}
                            className="px-2.5 py-1.5 text-xs font-bold text-ink-muted hover:text-ink-dark hover:bg-surface-warm transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          onClick={handleHeroAdd}
                          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 ${
                            heroAdded
                              ? "bg-forest text-gold-300"
                              : "bg-gradient-to-r from-[#B45309] to-[#C28833] hover:from-[#92400E] hover:to-[#78350F] text-white"
                          }`}
                        >
                          {heroAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                              <span>Added!</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Add</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Founder Hallmark Stamp */}
                <div className="flex items-center gap-3.5 bg-surface-warm p-3 rounded-2xl border border-border-light">
                  <div className="w-11 h-11 rounded-full overflow-hidden border border-gold-300 shrink-0 bg-white shadow-xs">
                    <img src="/dr-afroz.jpeg" alt="Dr. Khan Afroz Shams" className="w-full h-full object-cover object-top" />
                  </div>
                  <div className="text-xs">
                    <div className="font-bold text-ink-dark">Formulated by Dr. Khan Afroz Shams</div>
                    <div className="text-ink-subtle text-[11px]">Ph.D. Organizational Psychology • Certified Nutritional Counsellor</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. QUICK FLAVOR SELECTOR */}
      <section id="flavor-selector" className="py-14 sm:py-20 lg:py-24">
        <div className="container-custom space-y-10 sm:space-y-12">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-gold-700 bg-amber-100/70 px-3.5 py-1 rounded-full border border-amber-300/40">
              <Sparkles className="w-3.5 h-3.5 text-gold-600" aria-hidden="true" />
              <span>Interactive Taste Matcher</span>
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-ink-dark">
              What Are You Craving Today?
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted">
              Tap a flavor craving below to discover Dr. Afroz's matched handmade recipe.
            </p>
          </div>

          {/* Craving Chips */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {cravings.map((c) => {
              const isSelected = selectedCraving === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    setSelectedCraving(c.id);
                    triggerConfetti();
                  }}
                  className={`p-4 rounded-2xl border text-center transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "bg-forest text-white border-forest shadow-xl scale-[1.02]"
                      : "bg-white text-ink-muted border-border-light hover:border-gold-300 hover:bg-surface-warm hover:shadow-sm"
                  }`}
                >
                  <span className="text-3xl block mb-2" aria-hidden="true">{c.emoji}</span>
                  <span className="font-serif font-bold text-xs sm:text-sm block leading-tight truncate">{c.name}</span>
                  <span className={`text-[10px] block mt-1 font-medium ${isSelected ? "text-gold-300" : "text-ink-subtle"}`}>
                    {c.tag}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Matched Recipe Reveal Banner */}
          <div
            key={matchedCravingProduct.id}
            className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-gold-300/50 shadow-lg flex flex-col md:flex-row items-center justify-between gap-6 animate-fade-in"
          >
            <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shrink-0 border border-border-light bg-surface-warm shadow-md">
                <img
                  src={matchedCravingProduct.image || `/products/${matchedCravingProduct.id}.jpg`}
                  alt={matchedCravingProduct.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = "/products/kas-dryfruit-pista-walnut.jpg";
                  }}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-950 bg-amber-100 px-2.5 py-0.5 rounded-full">
                    {matchedCravingProduct.categoryLabel}
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 ${
                      matchedCravingProduct.inStock
                        ? "text-emerald-800 bg-emerald-50 border border-emerald-200"
                        : "text-rose-800 bg-rose-50 border border-rose-200"
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${matchedCravingProduct.inStock ? "bg-emerald-500" : "bg-rose-500"}`} />
                    {matchedCravingProduct.inStock ? "Fresh Batch Available" : "Sold Out Today"}
                  </span>
                </div>
                <h3 className="font-serif font-bold text-2xl text-ink-dark">
                  {matchedCravingProduct.name}
                </h3>
                <p className="text-xs sm:text-sm text-ink-light max-w-xl leading-relaxed">
                  {matchedCravingProduct.description}
                </p>
                <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start pt-1">
                  {matchedCravingProduct.badges.slice(0, 3).map((b, idx) => (
                    <span key={idx} className="text-[10px] font-semibold bg-surface-warm text-ink-muted px-2.5 py-0.5 rounded border border-border-light">
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right">
                <span className="text-xs text-ink-subtle block font-semibold">{matchedCravingProduct.weight}</span>
                <div className="font-serif font-bold text-3xl text-gold-600">₹{matchedCravingProduct.price}</div>
              </div>

              <button
                onClick={handleCravingAdd}
                disabled={!matchedCravingProduct.inStock}
                className={`px-6 py-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all shadow-md flex items-center gap-2 ${
                  !matchedCravingProduct.inStock
                    ? "bg-stone-200 text-stone-500 cursor-not-allowed border border-stone-300"
                    : cravingAdded
                    ? "bg-forest text-gold-300"
                    : "bg-gradient-to-r from-[#B45309] via-[#C28833] to-[#92400E] hover:from-[#92400E] hover:to-[#78350F] text-white"
                }`}
              >
                {!matchedCravingProduct.inStock ? (
                  <span>Unavailable</span>
                ) : cravingAdded ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    <span>Added to Bag!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Bag</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. TRUST PILLARS STRIP */}
      <section className="py-8 sm:py-14 bg-surface-warm/60 border-y border-border-light">
        <div className="container-custom">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                title: "Daily Small-Batch Rolling",
                detail: "Hand-rolled every morning in our hygiene-certified kitchen.",
                icon: "✨",
              },
              {
                title: "100% Desi Cow Ghee",
                detail: "Pure golden cow ghee. Zero palm oil, vanaspati or trans fats.",
                icon: "🥛",
              },
              {
                title: "Zero Refined Sugar",
                detail: "Naturally sweetened with Arabian dates, figs & raw jaggery.",
                icon: "🌿",
              },
              {
                title: "Psychology & Nutrition",
                detail: "Formulated for bio-availability and sustained emotional satiety.",
                icon: "🩺",
              },
            ].map((pillar, i) => (
              <div
                key={i}
                className="bg-forest text-[#FAF5EB] p-6 sm:p-7 rounded-2xl border border-forest-muted shadow-md space-y-2.5 hover:border-gold-400/50 transition-colors"
              >
                <span className="text-2xl block" aria-hidden="true">{pillar.icon}</span>
                <h4 className="font-serif font-bold text-base text-[#FFFDF8]">{pillar.title}</h4>
                <p className="text-xs text-[#DDE9E0] leading-relaxed">{pillar.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. THE SIGNATURE LADDU MENU */}
      <section className="py-14 sm:py-20 lg:py-24">
        <div className="container-custom space-y-10 sm:space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 border-b border-border-light pb-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-gold-700 bg-amber-50 px-3.5 py-1 rounded-full border border-amber-200 inline-block">
                The Homemade Menu
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-ink-dark">
                Signature Laddu Collection
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted">
                Hand-rolled with honest ingredients. Pick your box and enjoy fresh dispatch.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeCategory === cat.id
                      ? "bg-forest text-white shadow-md"
                      : "bg-white text-ink-muted border border-border-light hover:bg-surface-warm"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Product Cards Grid using unified ProductCard */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {displayProducts.slice(0, 6).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="text-center pt-4">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-gold-700 hover:text-gold-800 font-bold text-sm bg-white border border-gold-300 px-7 py-3.5 rounded-xl shadow-xs hover:shadow-md transition-all"
            >
              <span>Explore All 11 Handcrafted Recipes</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. NUTRITIONAL PSYCHOLOGY & THE 3 PILLARS */}
      <section className="bg-cream-warm py-16 sm:py-24 border-y border-border-light">
        <div className="container-custom space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-forest-700 bg-emerald-100/70 px-3.5 py-1 rounded-full border border-emerald-300/40">
              The Science of Mindful Snacking
            </span>
            <h3 className="text-3xl sm:text-4xl font-serif font-bold text-ink-dark">
              Why Snacking Should Feed Your Soul, Not Your Guilt
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
              Dr. Afroz's background in organizational psychology and nutritional counselling transforms traditional laddu making into an intentional daily wellness ritual.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="bg-white p-7 rounded-3xl border border-border-light space-y-4 shadow-sm hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-serif font-bold text-xl">
                <Brain className="w-6 h-6 text-amber-700" />
              </div>
              <h4 className="font-serif font-bold text-xl text-ink-dark">1. The Mind</h4>
              <p className="text-xs sm:text-sm text-ink-light leading-relaxed">
                Break the vicious cycle of afternoon sugar spikes and 4 PM caffeine crashes. Rich healthy fats from Mamra almonds and walnuts provide steady cognitive fuel and dopamine balance without sugar guilt.
              </p>
            </div>

            <div className="bg-white p-7 rounded-3xl border border-border-light space-y-4 shadow-sm hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-serif font-bold text-xl">
                <Heart className="w-6 h-6 text-emerald-700" />
              </div>
              <h4 className="font-serif font-bold text-xl text-ink-dark">2. The Body</h4>
              <p className="text-xs sm:text-sm text-ink-light leading-relaxed">
                Bio-available nutrition. Sprouted ragi delivers bio-active calcium for bone density, while A2 desi cow ghee contains butyric acid that accelerates nutrient absorption and supports gut health.
              </p>
            </div>

            <div className="bg-white p-7 rounded-3xl border border-border-light space-y-4 shadow-sm hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-800 flex items-center justify-center font-serif font-bold text-xl">
                <Sparkles className="w-6 h-6 text-indigo-700" />
              </div>
              <h4 className="font-serif font-bold text-xl text-ink-dark">3. The Soul</h4>
              <p className="text-xs sm:text-sm text-ink-light leading-relaxed">
                Ayurvedic chakra balance and mindful sensory eating. Slow down, chew deliberately, savor the aromatic green cardamom and nutty roasted sesame, reconnecting food to pure daily gratitude.
              </p>
            </div>
          </div>

          <div className="text-center pt-2">
            <Link
              href="/philosophy"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-700 hover:text-gold-700 transition-colors"
            >
              <span>Read Dr. Afroz's Full Philosophy Guide</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. GENERATIONAL NUTRITION FOR FAMILIES */}
      <section className="py-14 sm:py-20 lg:py-24">
        <div className="container-custom space-y-10 sm:space-y-12">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-gold-700 bg-amber-50 px-3.5 py-1 rounded-full border border-amber-200">
              For Every Phase of Life
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-ink-dark">
              Generational Nourishment
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted">
              Crafted for growing children, busy professionals, expectant mothers, and beloved elders.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-border-light space-y-3 shadow-xs hover:border-gold-300 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Baby className="w-5 h-5" />
              </div>
              <h4 className="font-serif font-bold text-base text-ink-dark">Growing Children</h4>
              <p className="text-xs text-ink-light leading-relaxed">
                Wholesome replacement for processed biscuits. Sprouted Ragi &amp; Gond supplies natural calcium for bone density.
              </p>
              <Link href="/shop/kas-millet-ragi-gond" className="text-xs font-bold text-gold-700 hover:underline block pt-1">
                Sprouted Ragi Laddu →
              </Link>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-border-light space-y-3 shadow-xs hover:border-gold-300 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h4 className="font-serif font-bold text-base text-ink-dark">Working Professionals</h4>
              <p className="text-xs text-ink-light leading-relaxed">
                Sustained afternoon focus. California Mamra almonds and walnuts provide omega-3 fats without post-lunch lethargy.
              </p>
              <Link href="/shop/kas-dryfruit-almond-date" className="text-xs font-bold text-gold-700 hover:underline block pt-1">
                Royal Nut Delight →
              </Link>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-border-light space-y-3 shadow-xs hover:border-gold-300 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
                <Heart className="w-5 h-5" />
              </div>
              <h4 className="font-serif font-bold text-base text-ink-dark">Mothers &amp; Postpartum</h4>
              <p className="text-xs text-ink-light leading-relaxed">
                Gentle recuperative nourishment. Sun-dried Anjeer and pure desi ghee support natural plant iron and lactation.
              </p>
              <Link href="/shop/kas-dryfruit-cashew-anjeer" className="text-xs font-bold text-gold-700 hover:underline block pt-1">
                Cashew &amp; Anjeer Bite →
              </Link>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-border-light space-y-3 shadow-xs hover:border-gold-300 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <h4 className="font-serif font-bold text-base text-ink-dark">Golden Age &amp; Elders</h4>
              <p className="text-xs text-ink-light leading-relaxed">
                Easy-to-digest joint comfort. Babool gond and roasted sesame provide gentle lubricating warmth and joint care.
              </p>
              <Link href="/shop/kas-millet-bajra-til" className="text-xs font-bold text-gold-700 hover:underline block pt-1">
                Bajra &amp; Sesame Laddu →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. LUXURY GIFT BOX SPOTLIGHT */}
      <section className="py-12 sm:py-18">
        <div className="container-custom">
          <div className="bg-gradient-cream-warm rounded-3xl p-6 sm:p-12 border-2 border-gold-300/60 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-4 max-w-xl text-center lg:text-left">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-950 bg-amber-200/90 px-3.5 py-1 rounded-full inline-block">
                🎁 Bespoke Wellness Gifting
              </span>
              <h3 className="text-3xl sm:text-4xl font-serif font-bold text-ink-dark">
                Signature Chakra Harmony Gift Box
              </h3>
              <p className="text-xs sm:text-sm text-ink-light leading-relaxed">
                12 assorted luxury laddus: Royal Almond Date, Sprouted Ragi Babool Gond, and Botanical Superseeds.
                Presented in an imperial festive sleeve with Dr. Afroz's Mindful Eating ritual card.
              </p>
              <div className="flex flex-wrap gap-2.5 justify-center lg:justify-start text-xs font-semibold text-forest-700">
                <span className="bg-white/80 px-2.5 py-1 rounded-lg border border-border-light">✓ Corporate Gifting</span>
                <span className="bg-white/80 px-2.5 py-1 rounded-lg border border-border-light">✓ Weddings &amp; Baby Showers</span>
                <span className="bg-white/80 px-2.5 py-1 rounded-lg border border-border-light">✓ Handwritten Gift Note Included</span>
              </div>
            </div>

            <div className="bg-white p-7 rounded-3xl border border-gold-300 shadow-lg text-center space-y-4 shrink-0 w-full sm:w-80">
              <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden bg-cream-warm border border-border-light mb-2">
                <img
                  src="/products/kas-gift-chakra-harmony-trio.jpg"
                  alt="Chakra Harmony Gift Box"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <span className="text-xs text-ink-subtle font-bold block uppercase tracking-wider">
                  Box of 12 Assorted (600g)
                </span>
                <div className="font-serif font-bold text-3xl text-gold-600">₹890</div>
              </div>
              <Link
                href="/shop/kas-gift-chakra-harmony-trio"
                className="cta-primary w-full py-3.5 text-xs font-bold"
              >
                <Gift className="w-4 h-4 text-gold-300" aria-hidden="true" />
                <span>Order Luxury Gift Box</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. CUSTOMER REVIEWS */}
      <CustomerReviews />

      {/* 9. BOTTOM CONCIERGE & DISPATCH BANNER */}
      <section className="py-14 sm:py-20">
        <div className="container-custom">
          <div className="bg-forest text-white rounded-3xl p-8 sm:p-14 text-center space-y-5 border border-forest-muted shadow-2xl relative overflow-hidden">
            <div className="space-y-2 max-w-xl mx-auto">
              <h3 className="text-3xl sm:text-4xl font-serif font-bold text-[#FFFDF8]">
                Fresh Batches Dispatched Daily Across India
              </h3>
              <p className="text-xs sm:text-sm text-[#DDE9E0] leading-relaxed">
                Pure desi cow ghee, honest nuts, sprouted millets, and zero white sugar. Experience the joy of guilt-free Indian sweetness.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
              <Link
                href="/shop"
                className="cta-primary w-full sm:w-auto px-8 py-3.5 text-sm"
              >
                Order Homemade Laddus
              </Link>
              <Link
                href="/consult"
                className="w-full sm:w-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-white/20"
              >
                Book Dietary Consultation with Dr. Afroz
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
