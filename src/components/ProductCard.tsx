"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShoppingBag, Check, Eye } from "lucide-react";
import { LadduProduct } from "@/types";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: LadduProduct;
  onQuickView?: (product: LadduProduct) => void;
  priority?: boolean;
}

export default function ProductCard({
  product,
  onQuickView,
}: ProductCardProps) {
  const { addToCart } = useCart();
  const [isAdded, setIsAdded] = useState(false);
  const [imgSrc, setImgSrc] = useState(
    product.image || `/products/${product.id}.jpg`
  );

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    addToCart(product, 1);
    if (!product.inStock) {
      return;
    }

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1800);
  };

  return (
    <article className="group relative bg-white rounded-2xl border border-border-light hover:border-gold-400/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden">
      {/* Product Image Area */}
      <div className="relative aspect-[16/11] w-full overflow-hidden bg-cream-warm">
        <Link href={`/shop/${product.id}`} className="block w-full h-full">
          <img
            src={imgSrc}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            onError={() => {
              setImgSrc("/products/kas-dryfruit-almond-date.jpg");
            }}
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <span
            className="w-4 h-4 rounded-[3px] border border-emerald-600 flex items-center justify-center bg-white shadow-xs"
            title="100% Vegetarian"
            aria-label="100% Vegetarian"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
          </span>

          {/* Stock / Fresh Daily Badge */}
          {!product.inStock ? (
            <span className="text-[10px] font-semibold bg-rose-100 text-rose-700 px-2.5 py-0.5 rounded-md border border-rose-200">
              Out of Stock
            </span>
          ) : (
            <span className="text-[10px] font-semibold bg-white/95 text-forest-700 px-2.5 py-0.5 rounded-md border border-border-light shadow-2xs">
              Fresh Daily
            </span>
          )}
        </div>

        {/* Quick View Button on Hover */}
        {onQuickView && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onQuickView(product);
            }}
            className="absolute bottom-2.5 left-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white/95 hover:bg-white text-ink-dark px-2.5 py-1 rounded-xl text-xs font-semibold shadow-md flex items-center gap-1 backdrop-blur-xs"
            aria-label={`Quick view ${product.name}`}
          >
            <Eye className="w-3.5 h-3.5 text-gold-600" />
            <span>Quick View</span>
          </button>
        )}
      </div>

      {/* Product Content Details */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          {/* Weight & Collection */}
          <div className="flex items-center justify-between text-[11px] text-ink-subtle">
            <span className="font-medium">{product.weight}</span>
            <span className="font-medium text-ink-muted">{product.categoryLabel}</span>
          </div>

          {/* Title & Tagline */}
          <div>
            <Link href={`/shop/${product.id}`} className="block">
              <h3 className="font-serif font-bold text-lg text-ink-dark group-hover:text-gold-600 transition-colors line-clamp-1">
                {product.name}
              </h3>
            </Link>
            <p className="text-xs text-forest-700 font-medium mt-0.5 line-clamp-1">
              {product.tagline}
            </p>
          </div>

          {/* Description snippet */}
          <p className="text-xs text-ink-light leading-relaxed line-clamp-2">
            {product.description}
          </p>

          {/* Dietary Badges */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {product.badges.slice(0, 2).map((b, idx) => (
              <span
                key={idx}
                className="text-[10px] font-semibold bg-surface-warm text-ink-muted px-2 py-0.5 rounded border border-border-light"
              >
                {b}
              </span>
            ))}
          </div>
        </div>

        {/* Pricing & CTA Footer */}
        <div className="pt-3 border-t border-border-light flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] text-ink-subtle block uppercase tracking-wider font-semibold">
              Fresh Daily • 250 g
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-serif font-bold text-2xl text-ink-dark">
                ₹{product.price}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/shop/${product.id}`}
              className="px-3 py-2 rounded-xl border border-border-mid text-ink-muted text-xs font-semibold hover:bg-surface-warm hover:text-ink-dark transition-colors"
            >
              Details
            </Link>

            <button
              onClick={handleAdd}
              disabled={!product.inStock}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm flex items-center gap-1.5 ${
                !product.inStock
                  ? "bg-stone-200 text-stone-500 cursor-not-allowed border border-stone-300 shadow-none"
                  : isAdded
                  ? "bg-forest text-gold-300"
                  : "bg-gradient-to-r from-[#B45309] via-[#C28833] to-[#92400E] hover:from-[#92400E] hover:to-[#78350F] text-white shadow-gold hover:shadow-gold-lg"
              }`}
            >
              {!product.inStock ? (
                <span>Unavailable</span>
              ) : isAdded ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                  <span>Added</span>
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
    </article>
  );
}
