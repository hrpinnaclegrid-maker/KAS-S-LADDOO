"use client";

import React from "react";
import { X, Sparkles, Check, AlertTriangle, ShieldCheck, Heart, ShoppingBag, CheckCircle2 } from "lucide-react";
import { LadduProduct } from "@/types";
import { Badge, Button, Card } from "@/components/ui";

interface ProductDetailModalProps {
  product: LadduProduct | null;
  onClose: () => void;
  onAddToCart: (product: LadduProduct) => void;
}

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  if (!product) return null;

  return (
    <div className="fixed inset-0 z-[500] overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-cream rounded-2xl max-w-2xl w-full border border-border-mid shadow-2xl overflow-hidden relative max-h-[90vh] flex flex-col">
        {/* Top Header */}
        <div className="bg-cream-warm p-6 border-b border-border-light flex items-start justify-between">
          <div className="space-y-1 pr-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" size="sm">{product.categoryLabel}</Badge>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded-full">
                <span className="w-2 h-2 rounded-sm border border-emerald-600 flex items-center justify-center bg-white shrink-0">
                  <span className="w-1 h-1 rounded-full bg-emerald-600"></span>
                </span>
                100% Vegetarian
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  product.inStock
                    ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                    : "bg-rose-100 text-rose-800 border border-rose-200"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${product.inStock ? "bg-emerald-600" : "bg-rose-600"}`}></span>
                {product.inStock ? "Available in Kitchen" : "Currently Unavailable"}
              </span>
            </div>
            <h3 className="font-serif font-bold text-2xl text-ink-dark pt-1">{product.name}</h3>
            {product.hindiName && <p className="text-xs text-ink-subtle font-serif">{product.hindiName}</p>}
            <p className="text-xs font-semibold text-forest-700">{product.tagline}</p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-border-mid text-ink-muted transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-ink-muted">
          {/* Product Image Banner */}
          <div className="aspect-[16/9] w-full rounded-xl overflow-hidden bg-surface-warm border border-border-light relative shadow-inner">
            <img
              src={product.image || `/products/${product.id}.jpg`}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = "/products/kas-dryfruit-pista-walnut.jpg";
              }}
            />
            <span className="absolute bottom-2.5 left-2.5 text-[10px] font-bold bg-ink-dark/85 backdrop-blur-sm text-gold-200 px-2.5 py-0.5 rounded-full">
              100% Desi Cow Ghee • Fresh Daily
            </span>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted">About This Recipe</h4>
            <p className="text-ink-muted leading-relaxed">{product.description}</p>
          </div>

          {/* Chakra Theme If Present */}
          {product.chakraTheme && (
            <Card variant="default" padding="md" className="space-y-1" style={{ borderColor: `${product.chakraTheme.accentColor}40`, backgroundColor: `${product.chakraTheme.accentColor}0D` }}>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" style={{ color: product.chakraTheme.accentColor }} aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: product.chakraTheme.accentColor }}>
                  Chakra Harmony Focus: {product.chakraTheme.chakraName}
                </span>
              </div>
              <p className="text-xs text-ink-muted">{product.chakraTheme.chakraMeaning}</p>
            </Card>
          )}

          {/* Ingredients Breakdown */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted">Pure Ingredients & Composition</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {product.ingredients.map((ingr, i) => (
                <div key={i} className="bg-white p-2.5 rounded-xl border border-border-light text-xs flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold-500" aria-hidden="true" />
                  <span>{ingr}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Nutrition Facts Table */}
          <Card variant="outlined" padding="lg" className="space-y-3">
            <div className="flex items-center justify-between border-b border-border-light pb-2">
              <span className="font-serif font-bold text-base text-ink-dark">Estimated Nutritional Profile</span>
              <span className="text-xs text-ink-muted">Serving: {product.nutrition.servingSize}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-surface-warm p-2.5 rounded-lg">
                <span className="text-ink-subtle block text-[10px] uppercase font-semibold">Calories</span>
                <span className="text-sm font-bold text-ink-dark">~{product.nutrition.caloriesApprox} kcal</span>
              </div>
              <div className="bg-surface-warm p-2.5 rounded-lg">
                <span className="text-ink-subtle block text-[10px] uppercase font-semibold">Protein</span>
                <span className="text-sm font-bold text-ink-dark">{product.nutrition.proteinG} g</span>
              </div>
              <div className="bg-surface-warm p-2.5 rounded-lg">
                <span className="text-ink-subtle block text-[10px] uppercase font-semibold">Healthy Fats</span>
                <span className="text-sm font-bold text-ink-dark">{product.nutrition.healthyFatsG} g</span>
              </div>
              <div className="bg-surface-warm p-2.5 rounded-lg">
                <span className="text-ink-subtle block text-[10px] uppercase font-semibold">Total Carbs</span>
                <span className="text-sm font-bold text-ink-dark">{product.nutrition.carbsG} g</span>
              </div>
              <div className="bg-surface-warm p-2.5 rounded-lg">
                <span className="text-ink-subtle block text-[10px] uppercase font-semibold">Dietary Fiber</span>
                <span className="text-sm font-bold text-ink-dark">{product.nutrition.dietaryFiberG} g</span>
              </div>
              <div className="bg-surface-warm p-2.5 rounded-lg">
                <span className="text-ink-subtle block text-[10px] uppercase font-semibold">Sweetener</span>
                <span className="text-xs font-bold text-forest-700 truncate block">{product.nutrition.sweetenerType}</span>
              </div>
            </div>
            <p className="text-[10px] text-ink-subtle italic">*Approximate laboratory nutritional calculation. Exact value depends on natural batch variation.</p>
          </Card>

          {/* Key Benefits */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted">Wellness & Nutritional Benefits</h4>
            <div className="space-y-1.5">
              {product.keyBenefits.map((benefit, i) => (
                <div key={i} className="flex items-start gap-2 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Allergen & Storage Advisories */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <Card variant="default" padding="md" className="bg-amber-50/70 border-amber-200/70 space-y-1">
              <div className="flex items-center gap-1.5 text-amber-900 font-bold">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                <span>Allergen Notice</span>
              </div>
              <p className="text-amber-950 text-[11px] leading-relaxed">{product.allergenWarning}</p>
            </Card>

            <Card variant="default" padding="md" className="bg-cream border-border-light space-y-1">
              <div className="flex items-center gap-1.5 text-ink-muted font-bold">
                <ShieldCheck className="w-3.5 h-3.5 text-forest-700" aria-hidden="true" />
                <span>Fresh Storage</span>
              </div>
              <p className="text-ink-muted text-[11px] leading-relaxed">{product.storageInstructions}</p>
            </Card>
          </div>
        </div>

        {/* Modal Bottom Footer / Add to Bag */}
        <div className="bg-cream-warm p-4 sm:p-6 border-t border-border-light">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="shrink-0">
              <span className="text-xs text-ink-muted">{product.weight}</span>
              <div className="text-2xl font-serif font-bold text-ink-dark">₹{product.price}</div>
            </div>

            {product.inStock ? (
              <button
                onClick={() => {
                  onAddToCart(product);
                  onClose();
                }}
                className="w-full sm:flex-1 py-3.5 px-6 rounded-2xl font-bold text-sm tracking-wide text-white transition-all duration-200 flex items-center justify-center gap-2 shadow-md hover:shadow-lg active:translate-y-0 hover:-translate-y-0.5 cursor-pointer"
                style={{
                  background: "linear-gradient(135deg, #B45309 0%, #C28833 50%, #8A3B05 100%)",
                  color: "#FFFFFF",
                  boxShadow: "0 4px 14px rgba(180, 83, 9, 0.35)",
                }}
              >
                <ShoppingBag className="w-4 h-4 text-white" />
                <span style={{ color: "#FFFFFF" }}>Add to Bag &mdash; ₹{product.price}</span>
              </button>
            ) : (
              <button
                disabled
                className="w-full sm:flex-1 py-3.5 px-6 rounded-2xl font-bold text-sm tracking-wide text-stone-500 bg-stone-200 border border-stone-300 transition-all flex items-center justify-center gap-2 cursor-not-allowed shadow-none"
              >
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                <span>Currently Unavailable (Out of Stock)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}