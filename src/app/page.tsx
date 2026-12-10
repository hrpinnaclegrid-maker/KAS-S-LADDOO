"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  ArrowRight,
  Check,
  Star,
  Plus,
  Minus,
  Heart,
  Brain,
  Baby,
  Users,
  Award,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { initialProducts } from "@/data/initialData";
import { useCart } from "@/context/CartContext";
import CustomerReviews from "@/components/CustomerReviews";
import ProductCard from "@/components/ProductCard";

const varieties = [
  {
    id: "royal-date",
    code: "01",
    name: "Royal Date, Almond & Pistachio",
    note: "Dates, almonds, cashews & pistachios",
    productId: "kas-royal-date-almond-pistachio",
  },
  {
    id: "anjeer",
    code: "02",
    name: "Anjeer, Walnut & Almond",
    note: "Sun-dried figs, walnuts & almonds",
    productId: "kas-anjeer-walnut-almond",
  },
  {
    id: "coconut",
    code: "03",
    name: "Coconut, Cashew & Date",
    note: "Desiccated coconut, cashews & dates",
    productId: "kas-coconut-cashew-date",
  },
  {
    id: "nut-seed",
    code: "04",
    name: "Nut & Seed Nourishment",
    note: "Pumpkin, sunflower, sesame & flax",
    productId: "kas-nut-seed-nourishment",
  },
  {
    id: "choco-ragi",
    code: "05",
    name: "Dark Chocolate / Cocoa Ragi",
    note: "Unique recipe with finger millet",
    productId: "kas-dark-chocolate-cocoa-ragi",
  },
];

const categories = [
  { id: "all", label: "All 5 Varieties" },
  { id: "dry-fruits", label: "Dry Fruits" },
  { id: "specialty", label: "Nut & Seed" },
  { id: "millets", label: "Unique Recipe (Ragi)" },
] as const;

export default function HomePage() {
  const { addToCart } = useCart();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [selectedVariety, setSelectedVariety] = useState<string>("royal-date");
  const [heroQuantity, setHeroQuantity] = useState(1);
  const [heroAdded, setHeroAdded] = useState(false);
  const [varietyAdded, setVarietyAdded] = useState(false);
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

  const handleHeroAdd = () => {
    const heroProduct = productsList[0] || initialProducts[0];
    addToCart(heroProduct, heroQuantity);
    if (!heroProduct.inStock) return;
    setHeroAdded(true);
    setTimeout(() => setHeroAdded(false), 1800);
  };

  const matchedProduct =
    productsList.find((p) => p.id === varieties.find((v) => v.id === selectedVariety)?.productId) ||
    productsList[0] ||
    initialProducts[0];

  const handleVarietyAdd = () => {
    addToCart(matchedProduct, 1);
    if (!matchedProduct.inStock) return;
    setVarietyAdded(true);
    setTimeout(() => setVarietyAdded(false), 1800);
  };

  const displayProducts = productsList.filter((p) => {
    if (activeCategory === "all") return true;
    return p.category === activeCategory;
  });

  return (
    <div className="flex flex-col w-full pb-16">
      {/* 1. HERO SECTION */}
      <section className="bg-cream-warm py-14 sm:py-20 lg:py-24 border-b border-border-light">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left: Editorial Copy */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2.5 bg-white border border-border-mid px-3.5 py-1.5 rounded-full text-[11px] font-semibold text-ink-mid tracking-wide">
                <span className="w-3.5 h-3.5 rounded-[3px] border border-emerald-600 flex items-center justify-center bg-white shrink-0" aria-hidden="true">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                </span>
                <span>100% Vegetarian</span>
                <span className="text-border-dark">&bull;</span>
                <span>Prepared Fresh Daily</span>
                <span className="text-border-dark">&bull;</span>
                <span>250 g Retail Pack</span>
              </div>

              <div className="space-y-4">
                <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-serif font-bold text-ink-dark leading-[1.1] tracking-tight">
                  Handcrafted Indian Luxury.{" "}
                  <span className="text-[#92400E]">Nourishment for Mind, Body &amp; Soul.</span>
                </h1>
                <p className="text-lg sm:text-xl font-serif text-forest-700 font-medium">
                  Five signature homemade laddu varieties prepared fresh daily with dates, dry fruits, seeds, and finger millet.
                </p>
              </div>

              <p className="text-ink-light text-base leading-relaxed max-w-xl mx-auto lg:mx-0">
                Formulated by <strong className="text-ink-dark">Dr. Khan Afroz Shams</strong>, uniting nutritional
                psychology with honest, traditional ingredients—no refined sugar, no preservatives, rolled fresh daily.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-1">
                <Link href="/shop" className="cta-primary w-full sm:w-auto px-7 py-3.5 text-sm">
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  <span>Shop Fresh Daily Collection</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <a href="#variety-selector" className="cta-secondary w-full sm:w-auto px-6 py-3.5 text-sm">
                  <span>Compare All 5 Varieties</span>
                </a>
              </div>

              {/* Quiet Trust Line */}
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs font-medium text-ink-muted">
                <div className="flex items-center gap-1.5">
                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                    ))}
                  </div>
                  <span className="font-semibold text-ink-dark">4.9</span>
                  <span>(1,400+ Families)</span>
                </div>
                <span aria-hidden="true">&bull;</span>
                <span className="inline-flex items-center gap-1 text-ink-mid">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  FSSAI Reg. 23326011007341
                </span>
                <span aria-hidden="true">&bull;</span>
                <span>12:00 PM Cut-Off &bull; 24-Hr Fresh Dispatch</span>
              </div>
            </div>

            {/* Right: Clean Flagship Showcase */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-md border border-border-light space-y-4">
                <div className="flex items-center justify-between border-b border-border-light pb-3">
                  <span className="text-[11px] font-bold text-forest-700 uppercase tracking-wider">
                    Fresh Daily Batch
                  </span>
                  <span className="text-[11px] font-semibold text-ink-muted">250 g Retail Pack</span>
                </div>

                <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-surface-warm border border-border-light">
                  <img
                    src="/products/kas-dryfruit-almond-date.jpg"
                    alt="Royal Date, Almond & Pistachio Laddu"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-1.5">
                  <h2 className="font-serif font-bold text-xl text-ink-dark">
                    Royal Date, Almond &amp; Pistachio Laddu
                  </h2>
                  <p className="text-xs text-ink-light leading-relaxed">
                    Soft Arabian dates, roasted almonds, cashews, green pistachios, and cardamom powder—prepared fresh daily.
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border-light">
                  <div>
                    <span className="text-[10px] text-ink-subtle font-semibold uppercase tracking-wider block">
                      MRP (Incl. of all taxes)
                    </span>
                    <span className="font-serif font-bold text-2xl text-ink-dark">₹750</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center bg-cream border border-border-mid rounded-lg overflow-hidden">
                      <button
                        onClick={() => setHeroQuantity(Math.max(1, heroQuantity - 1))}
                        className="px-2.5 py-2 text-xs font-bold text-ink-muted hover:text-ink-dark transition-colors"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 text-xs font-bold w-6 text-center">{heroQuantity}</span>
                      <button
                        onClick={() => setHeroQuantity(heroQuantity + 1)}
                        className="px-2.5 py-2 text-xs font-bold text-ink-muted hover:text-ink-dark transition-colors"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      onClick={handleHeroAdd}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
                        heroAdded
                          ? "bg-forest text-white"
                          : "bg-[#92400E] hover:bg-[#78350F] text-white"
                      }`}
                    >
                      {heroAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Add to Bag</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Founder attribution */}
                <div className="flex items-center gap-3 pt-3 border-t border-border-light">
                  <div className="w-9 h-9 rounded-full overflow-hidden border border-border-mid shrink-0 bg-cream">
                    <img src="/dr-afroz.jpeg" alt="Dr. Khan Afroz Shams" className="w-full h-full object-cover object-top" />
                  </div>
                  <div className="text-[11px]">
                    <div className="font-semibold text-ink-dark">Dr. Khan Afroz Shams</div>
                    <div className="text-ink-subtle">Ph.D. Organizational Psychology &bull; Nutritional Counsellor</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. QUICK VARIETY EXPLORER */}
      <section id="variety-selector" className="py-14 sm:py-20">
        <div className="container-custom space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-widest text-gold-700">
              Our 5 Signature Recipes
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-ink-dark">
              Explore by Variety
            </h2>
            <p className="text-sm text-ink-muted">
              Select a recipe below to inspect ingredients and order a fresh daily 250 g pack.
            </p>
          </div>

          {/* Numbered Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {varieties.map((v) => {
              const isSelected = selectedVariety === v.id;
              return (
                <button
                  key={v.id}
                  onClick={() => setSelectedVariety(v.id)}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? "bg-forest text-white border-forest shadow-md"
                      : "bg-white text-ink-dark border-border-light hover:border-border-dark hover:bg-surface-warm"
                  }`}
                >
                  <span
                    className={`text-[10px] font-bold tracking-widest uppercase block mb-1.5 ${
                      isSelected ? "text-gold-300" : "text-ink-subtle"
                    }`}
                  >
                    {v.code} &bull; Fresh Daily
                  </span>
                  <span className="font-serif font-bold text-sm block leading-snug">{v.name}</span>
                  <span className={`text-[11px] block mt-1 ${isSelected ? "text-[#DDE9E0]" : "text-ink-muted"}`}>
                    {v.note}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Matched Recipe Detail Card */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-border-light shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden shrink-0 border border-border-light bg-surface-warm">
                <img
                  src={matchedProduct.image || "/products/kas-dryfruit-almond-date.jpg"}
                  alt={matchedProduct.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = "/products/kas-dryfruit-almond-date.jpg";
                  }}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                  <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                    Fresh Daily
                  </span>
                  <span className="text-[11px] font-medium text-ink-muted">
                    {matchedProduct.categoryLabel}
                  </span>
                </div>
                <h3 className="font-serif font-bold text-2xl text-ink-dark">
                  {matchedProduct.name}
                </h3>
                <p className="text-xs sm:text-sm text-ink-light max-w-xl leading-relaxed">
                  {matchedProduct.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5 shrink-0">
              <div className="text-right">
                <span className="text-xs text-ink-subtle block font-medium">{matchedProduct.weight}</span>
                <div className="font-serif font-bold text-2xl text-ink-dark">₹{matchedProduct.price}</div>
              </div>

              <button
                onClick={handleVarietyAdd}
                disabled={!matchedProduct.inStock}
                className={`px-5 py-3 rounded-xl font-semibold text-xs sm:text-sm transition-colors flex items-center gap-2 ${
                  !matchedProduct.inStock
                    ? "bg-stone-200 text-stone-500 cursor-not-allowed"
                    : varietyAdded
                    ? "bg-forest text-white"
                    : "bg-[#92400E] hover:bg-[#78350F] text-white"
                }`}
              >
                {!matchedProduct.inStock ? (
                  <span>Unavailable</span>
                ) : varietyAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added</span>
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

      {/* 3. CRAFTSMANSHIP PILLARS */}
      <section className="py-12 bg-surface-warm/70 border-y border-border-light">
        <div className="container-custom">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                num: "01",
                title: "Prepared Fresh Daily",
                detail: "Hand-rolled daily in small batches in our FSSAI-registered kitchen (Reg. 23326011007341).",
              },
              {
                num: "02",
                title: "Honest Whole Ingredients",
                detail: "Dates, dry fruits, seeds, and finger millet (ragi) with zero artificial colours or preservatives.",
              },
              {
                num: "03",
                title: "Zero Refined Sugar",
                detail: "Naturally sweetened with Arabian dates and dried figs for balanced everyday enjoyment.",
              },
              {
                num: "04",
                title: "Psychology & Nutrition",
                detail: "Formulated for mindful portioning, steady energy, and guilt-free family snacking.",
              },
            ].map((pillar) => (
              <div
                key={pillar.num}
                className="bg-forest text-[#FAF5EB] p-6 rounded-2xl border border-forest-muted space-y-2"
              >
                <span className="text-[11px] font-bold tracking-widest text-gold-300 block">{pillar.num}</span>
                <h4 className="font-serif font-bold text-base text-white">{pillar.title}</h4>
                <p className="text-xs text-[#DDE9E0] leading-relaxed">{pillar.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. THE SIGNATURE LADDU MENU */}
      <section className="py-14 sm:py-20">
        <div className="container-custom space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 border-b border-border-light pb-6">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-widest text-gold-700">
                Fresh Daily Menu
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-ink-dark">
                Signature Laddu Collection
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted">
                All 5 varieties are crafted fresh daily in 250 g packs (₹750).
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    activeCategory === cat.id
                      ? "bg-forest text-white"
                      : "bg-white text-ink-muted border border-border-light hover:bg-surface-warm"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="text-center pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-ink-dark hover:text-gold-700 font-semibold text-sm bg-white border border-border-mid px-6 py-3 rounded-xl shadow-xs hover:shadow-sm transition-all"
            >
              <span>View Full Collection &amp; Nutrition Details</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. NUTRITIONAL PSYCHOLOGY & THE 3 PILLARS */}
      <section className="bg-cream-warm py-16 sm:py-20 border-y border-border-light">
        <div className="container-custom space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-widest text-forest-700">
              Mindful Nutrition Philosophy
            </span>
            <h3 className="text-3xl sm:text-4xl font-serif font-bold text-ink-dark">
              Mind, Body &amp; Soul
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
              Dr. Afroz&apos;s background in organizational psychology and nutritional counselling turns everyday snacking into an intentional wellness ritual.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-7 rounded-2xl border border-border-light space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center">
                <Brain className="w-5 h-5" />
              </div>
              <h4 className="font-serif font-bold text-xl text-ink-dark">1. The Mind</h4>
              <p className="text-xs sm:text-sm text-ink-light leading-relaxed">
                Replace afternoon sugar spikes with sustained energy from roasted almonds, walnuts, and dates.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-border-light space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
                <Heart className="w-5 h-5" />
              </div>
              <h4 className="font-serif font-bold text-xl text-ink-dark">2. The Body</h4>
              <p className="text-xs sm:text-sm text-ink-light leading-relaxed">
                Whole nuts, seeds, dried figs, and finger millet (ragi) provide natural fiber, plant fats, and minerals.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-border-light space-y-3">
              <div className="w-10 h-10 rounded-xl bg-surface-warm text-ink-dark flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-forest-700" />
              </div>
              <h4 className="font-serif font-bold text-xl text-ink-dark">3. The Soul</h4>
              <p className="text-xs sm:text-sm text-ink-light leading-relaxed">
                Mindful, unhurried enjoyment of honest homemade recipes crafted fresh daily without shortcuts.
              </p>
            </div>
          </div>

          <div className="text-center">
            <Link
              href="/philosophy"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-700 hover:text-gold-700 transition-colors"
            >
              <span>Read Dr. Afroz&apos;s Full Philosophy Guide</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. GENERATIONAL NUTRITION FOR FAMILIES */}
      <section className="py-14 sm:py-20">
        <div className="container-custom space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-widest text-gold-700">
              For Every Phase of Life
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-ink-dark">
              Generational Nourishment
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted">
              Thoughtfully crafted for growing children, working professionals, mothers, and elders.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-border-light space-y-3">
              <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-800 flex items-center justify-center">
                <Baby className="w-4 h-4" />
              </div>
              <h4 className="font-serif font-bold text-base text-ink-dark">Growing Children</h4>
              <p className="text-xs text-ink-light leading-relaxed">
                Wholesome replacement for processed treats. Finger millet (Ragi) &amp; dark chocolate crafted fresh daily.
              </p>
              <Link href="/shop/kas-dark-chocolate-cocoa-ragi" className="text-xs font-semibold text-gold-700 hover:underline block pt-1">
                Dark Chocolate / Cocoa Ragi Laddu →
              </Link>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-border-light space-y-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <h4 className="font-serif font-bold text-base text-ink-dark">Working Professionals</h4>
              <p className="text-xs text-ink-light leading-relaxed">
                Sustained afternoon focus with dates, almonds, and pistachios—no post-lunch sugar crash.
              </p>
              <Link href="/shop/kas-royal-date-almond-pistachio" className="text-xs font-semibold text-gold-700 hover:underline block pt-1">
                Royal Date, Almond &amp; Pistachio Laddu →
              </Link>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-border-light space-y-3">
              <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-800 flex items-center justify-center">
                <Heart className="w-4 h-4" />
              </div>
              <h4 className="font-serif font-bold text-base text-ink-dark">Mothers &amp; Families</h4>
              <p className="text-xs text-ink-light leading-relaxed">
                Gentle nourishment with sun-dried Anjeer, walnuts, and almonds prepared fresh daily.
              </p>
              <Link href="/shop/kas-anjeer-walnut-almond" className="text-xs font-semibold text-gold-700 hover:underline block pt-1">
                Anjeer, Walnut &amp; Almond Laddu →
              </Link>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-border-light space-y-3">
              <div className="w-9 h-9 rounded-lg bg-surface-warm text-ink-dark flex items-center justify-center">
                <Award className="w-4 h-4 text-forest-700" />
              </div>
              <h4 className="font-serif font-bold text-base text-ink-dark">Golden Age &amp; Elders</h4>
              <p className="text-xs text-ink-light leading-relaxed">
                Nutrient-dense whole seeds and nuts including pumpkin, sunflower, sesame, and flaxseed.
              </p>
              <Link href="/shop/kas-nut-seed-nourishment" className="text-xs font-semibold text-gold-700 hover:underline block pt-1">
                Nut &amp; Seed Nourishment Laddu →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CUSTOMER REVIEWS */}
      <CustomerReviews />
    </div>
  );
}
