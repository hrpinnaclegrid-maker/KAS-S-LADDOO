"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Search,
  Filter,
  Eye,
  Sparkles,
  Check,
  ShieldCheck,
  SlidersHorizontal,
  ArrowRight,
  X,
  Clock,
} from "lucide-react";
import { ORDER_DISPATCH_SHORT_NOTICE } from "@/lib/bookingCutoff";
import { initialProducts } from "@/data/initialData";
import { LadduProduct, ProductCategory } from "@/types";
import { useCart } from "@/context/CartContext";
import ProductDetailModal from "@/components/ProductDetailModal";
import ProductCard from "@/components/ProductCard";
import { Container, Section, SectionHeader, Badge, Button } from "@/components/ui";

const categories = [
  { id: "all", label: "All 5 Varieties" },
  { id: "dry-fruits", label: "Dry Fruits Laddus" },
  { id: "specialty", label: "Nut & Seed Collection" },
  { id: "millets", label: "Unique Recipe (Ragi)" },
] as const;

const quickTags = [
  { id: "all", label: "All Varieties" },
  { id: "Fresh Daily", label: "Fresh Daily" },
  { id: "Zero Refined Sugar", label: "Zero Refined Sugar" },
  { id: "High Fiber", label: "High Fiber" },
  { id: "Unique Recipe", label: "Unique Recipe" },
] as const;

export default function ShopPage() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState<LadduProduct[]>(initialProducts);
  const [availabilityFilter, setAvailabilityFilter] = useState<"all" | "available" | "unavailable">("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [modalProduct, setModalProduct] = useState<LadduProduct | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Fetch live products from DB so real-time availability changes reflect here
  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
      })
      .catch((err) => console.error("Error fetching live products:", err));
  }, []);

  const availableCount = useMemo(() => products.filter((p) => p.inStock).length, [products]);
  const unavailableCount = useMemo(() => products.filter((p) => !p.inStock).length, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Availability filter
      if (availabilityFilter === "available" && !product.inStock) return false;
      if (availabilityFilter === "unavailable" && product.inStock) return false;

      // Category filter
      if (selectedCategory !== "all" && product.category !== selectedCategory) return false;

      // Tag filter
      if (selectedTag !== "all" && !product.badges.includes(selectedTag)) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = product.name.toLowerCase().includes(q);
        const matchDesc = product.description.toLowerCase().includes(q);
        const matchIngr = product.ingredients.some((i) => i.toLowerCase().includes(q));
        if (!matchName && !matchDesc && !matchIngr) return false;
      }
      return true;
    });
  }, [products, availabilityFilter, selectedCategory, selectedTag, searchQuery]);

  const handleAdd = (p: LadduProduct) => {
    if (!p.inStock) {
      alert(`"${p.name}" is currently unavailable. Please choose another recipe.`);
      return;
    }
    addToCart(p);
    setAddedId(p.id);
    setTimeout(() => setAddedId(null), 1800);
  };

  const clearFilters = () => {
    setSelectedCategory("all");
    setSelectedTag("all");
    setAvailabilityFilter("all");
    setSearchQuery("");
  };

  const hasActiveFilters = selectedCategory !== "all" || selectedTag !== "all" || availabilityFilter !== "all" || searchQuery.trim();

  return (
    <div className="py-10 sm:py-16 space-y-10">
      <Container>
        {/* Page Banner */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            {/* 100% Pure Vegetarian Assurance Badge Above */}
            <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-300 px-3 py-1 rounded-full text-xs font-bold text-emerald-800 mb-2 shadow-xs">
              <span className="w-3 h-3 rounded-sm border border-emerald-600 flex items-center justify-center bg-white shrink-0" aria-hidden="true">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
              </span>
              <span>100% Pure Vegetarian Assurance</span>
              <span className="text-emerald-300">•</span>
              <span className="text-emerald-700 font-semibold">Fresh Daily • Artisanal Kitchen</span>
            </div>

            <SectionHeader
              label="Artisanal Kitchen Selection"
              title="The Homemade Laddu Collection"
              description="Our 5 signature varieties prepared fresh daily in 250 g retail packs using wholesome dates, dry fruits, seeds, and finger millet."
            />
          </div>
        </div>

        {/* Order Cut-off & 24-Hour Fresh Dispatch Notice */}
        <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 flex items-start sm:items-center gap-3">
          <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <div>
            <strong>Order Cut-Off &amp; Dispatch Time:</strong> {ORDER_DISPATCH_SHORT_NOTICE}
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-white rounded-2xl p-5 border border-border-light shadow-sm space-y-4 animate-fade-in-up">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                placeholder="Search almond, ragi, dates, fig, gond..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-surface-warm border border-border-mid rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/30 text-ink-dark"
              />
            </div>

            {/* Quick Priority Tags */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              <SlidersHorizontal className="w-3.5 h-3.5 text-ink-subtle shrink-0" aria-hidden="true" />
              {quickTags.map((tag) => (
                <button
                  key={tag.id}
                  onClick={() => setSelectedTag(tag.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedTag === tag.id
                      ? "bg-forest text-white"
                      : "bg-surface-warm text-ink-muted hover:bg-border-mid"
                  }`}
                >
                  {tag.label}
                </button>
              ))}
            </div>
          </div>

          {/* Availability Filter Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border-light text-xs">
            <div className="flex items-center gap-2">
              <span className="text-ink-muted font-bold text-[11px] uppercase tracking-wider">Availability:</span>
              <button
                onClick={() => setAvailabilityFilter("all")}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  availabilityFilter === "all"
                    ? "bg-ink-dark text-white shadow-xs"
                    : "bg-surface-warm text-ink-muted hover:bg-border-mid"
                }`}
              >
                All ({products.length})
              </button>
              <button
                onClick={() => setAvailabilityFilter("available")}
                className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                  availabilityFilter === "available"
                    ? "bg-emerald-700 text-white shadow-xs"
                    : "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span>Available ({availableCount})</span>
              </button>
              {unavailableCount > 0 && (
                <button
                  onClick={() => setAvailabilityFilter("unavailable")}
                  className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                    availabilityFilter === "unavailable"
                      ? "bg-rose-700 text-white shadow-xs"
                      : "bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
                  <span>Currently Unavailable ({unavailableCount})</span>
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-xs text-rose-600 hover:text-rose-800 font-semibold flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-border-light">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? "bg-gold-600 text-white shadow-sm"
                    : "bg-surface-warm text-ink-muted hover:bg-border-mid"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <div className="flex items-center justify-between pt-2 border-t border-border-light">
              <span className="text-xs text-ink-muted">Active filters</span>
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Clear All
              </Button>
            </div>
          )}
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-border-light space-y-3 animate-fade-in-up">
            <p className="text-sm text-ink-light">No laddus match your selected filters.</p>
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Reset Filters
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {filteredProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onQuickView={setModalProduct}
                />
              ))}
            </div>

            <div className="text-center pt-8 animate-fade-in-up">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-gold-600 font-bold hover:text-gold-700"
              >
                View All Products
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </>
        )}
      </Container>

      {/* Quick view modal */}
      <ProductDetailModal
        product={modalProduct}
        onClose={() => setModalProduct(null)}
        onAddToCart={(p) => addToCart(p)}
      />
    </div>
  );
}