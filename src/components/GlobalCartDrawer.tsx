"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck, Truck, Sparkles, MessageCircle } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shipping";

export default function GlobalCartDrawer() {
  const {
    cart,
    cartTotal,
    cartCount,
    updateQuantity,
    removeFromCart,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
  } = useCart();

  const [isGiftWrap, setIsGiftWrap] = useState(false);

  if (!isCartDrawerOpen) return null;

  const freeShippingThreshold = FREE_SHIPPING_THRESHOLD;
  const freeShippingEligible = cartTotal >= freeShippingThreshold;
  const shippingFee = cartTotal === 0 || freeShippingEligible ? 0 : null;
  const total = cartTotal;

  return (
    <div
      className="fixed inset-0 z-[400] overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      {/* Backdrop overlay */}
      <div
        className="absolute inset-0 cursor-pointer"
        onClick={() => setIsCartDrawerOpen(false)}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-md bg-cream h-full shadow-2xl flex flex-col justify-between border-l border-border-mid z-10">
        {/* Top Header */}
        <div className="p-5 bg-cream-warm border-b border-border-light flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-forest text-gold-300 flex items-center justify-center shadow-xs">
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-ink-dark leading-tight">Your Laddu Bag</h3>
              <p className="text-[11px] text-ink-muted">Handmade Fresh by Dr. KAS</p>
            </div>
            <span className="text-xs bg-forest text-gold-300 font-bold px-2 py-0.5 rounded-full ml-1" aria-label={`${cartCount} items`}>
              {cartCount}
            </span>
          </div>

          <button
            onClick={() => setIsCartDrawerOpen(false)}
            className="p-2 rounded-xl hover:bg-border-mid text-ink-muted hover:text-ink-dark transition-colors"
            aria-label="Close shopping bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress bar */}
        <div className="bg-surface-warm px-5 py-3 border-b border-border-light">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted mb-1.5">
            <span className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-forest-700 shrink-0" aria-hidden="true" />
              <span>
                {freeShippingEligible
                  ? "🎉 Qualified for Free Pan-India Express Delivery!"
                  : `Add ₹${freeShippingThreshold - cartTotal} more for Free Express Delivery`}
              </span>
            </span>
            <span className="text-[11px] text-gold-700 font-bold">
              {Math.min(100, Math.round((cartTotal / freeShippingThreshold) * 100))}%
            </span>
          </div>
          <div className="w-full bg-border-mid rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-gold-500 to-forest h-1.5 rounded-full transition-all duration-300"
              style={{
                width: `${Math.min(100, (cartTotal / freeShippingThreshold) * 100)}%`,
              }}
              role="progressbar"
              aria-valuenow={Math.min(100, (cartTotal / freeShippingThreshold) * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Free shipping progress"
            />
          </div>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          {cart.length === 0 ? (
            <div className="text-center py-20 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-cream-warm flex items-center justify-center text-ink-subtle border border-border-light shadow-inner">
                <ShoppingBag className="w-8 h-8 opacity-40 text-gold-700" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h4 className="font-serif font-bold text-xl text-ink-dark">Your bag is empty</h4>
                <p className="text-xs text-ink-muted max-w-xs mx-auto leading-relaxed">
                  Discover dry fruits, sprouted millets, and ancient seeds handcrafted with pure desi cow ghee.
                </p>
              </div>
              <Link
                href="/shop"
                onClick={() => setIsCartDrawerOpen(false)}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#B45309] to-[#C28833] text-white px-6 py-3 rounded-xl text-xs font-bold hover:shadow-md transition-all"
              >
                <span>Browse The Collection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.product.id}
                className="bg-white p-3.5 rounded-2xl border border-border-light space-y-3 shadow-xs hover:border-gold-300/60 transition-colors"
              >
                <div className="flex gap-3">
                  {/* Thumbnail Image */}
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-cream-warm shrink-0 border border-border-light">
                    <img
                      src={item.product.image || `/products/${item.product.id}.jpg`}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = "/products/kas-dryfruit-almond-date.jpg";
                      }}
                    />
                  </div>

                  <div className="flex-1 min-w-0 pr-1">
                    <div className="flex items-start justify-between gap-1">
                      <div>
                        <span className="text-[9px] font-bold uppercase tracking-wider text-amber-900 bg-amber-50 px-1.5 py-0.5 rounded">
                          {item.product.categoryLabel}
                        </span>
                        <h5 className="font-serif font-bold text-sm text-ink-dark truncate mt-0.5">
                          {item.product.name}
                        </h5>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="p-1 text-ink-subtle hover:text-rose-600 transition-colors shrink-0"
                        title="Remove item"
                        aria-label={`Remove ${item.product.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-[11px] text-ink-subtle block">{item.product.weight}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border-light pt-2.5">
                  <div className="flex items-center gap-2 bg-surface-warm border border-border-mid rounded-xl px-2.5 py-1">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="p-0.5 text-ink-light hover:text-ink-dark font-bold"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold text-ink-dark w-5 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      className="p-0.5 text-ink-light hover:text-ink-dark font-bold"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="text-right">
                    <span className="text-sm font-serif font-bold text-ink-dark">
                      ₹{item.product.price * item.quantity}
                    </span>
                    <span className="text-[10px] text-ink-subtle block">
                      (₹{item.product.price} each)
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Bottom Actions */}
        {cart.length > 0 && (
          <div className="p-5 bg-cream-warm border-t border-border-light space-y-3.5">
            {/* Complimentary Gift Card Option */}
            <label className="flex items-center gap-2 text-xs text-ink-light cursor-pointer select-none bg-white p-2.5 rounded-xl border border-border-light">
              <input
                type="checkbox"
                checked={isGiftWrap}
                onChange={(e) => setIsGiftWrap(e.target.checked)}
                className="w-4 h-4 text-gold-600 rounded border-border-mid focus:ring-gold-500"
              />
              <span className="flex-1">
                <strong className="text-ink-dark">Add Gift Ribbon &amp; Note:</strong> Free festive card included
              </span>
            </label>

            <div className="space-y-1.5 text-xs text-ink-muted">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-ink-dark">₹{cartTotal}</span>
              </div>
              <div className="flex justify-between">
                <span>Express Kitchen Dispatch</span>
                <span className="font-semibold text-forest-700">
                  {shippingFee === 0 ? "FREE" : "By destination"}
                </span>
              </div>
              <div className="flex justify-between text-base font-serif font-bold text-ink-dark pt-2 border-t border-border-mid">
                <span>{shippingFee === 0 ? "Total Amount" : "Subtotal"}</span>
                <span className="text-gold-600 font-serif">₹{total}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                href="/cart"
                onClick={() => setIsCartDrawerOpen(false)}
                className="w-full text-center py-3 rounded-xl border border-border-mid text-xs font-semibold text-ink-muted hover:bg-surface-warm transition-all"
              >
                View Full Bag
              </Link>
              <Link
                href="/checkout"
                onClick={() => setIsCartDrawerOpen(false)}
                className="w-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-[#B45309] via-[#C28833] to-[#92400E] hover:from-[#92400E] hover:to-[#78350F] text-white py-3 rounded-xl text-xs font-bold shadow-md transition-all"
              >
                <span>Checkout</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[10px] text-ink-muted pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              <span>100% Desi Cow Ghee • Authentic Hand-Rolled • Secure Checkout</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
