"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Truck,
  ArrowLeft,
  Clock,
} from "lucide-react";
import { getOrderDispatchInfo } from "@/lib/bookingCutoff";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shipping";
import { useCart } from "@/context/CartContext";
import { Container, Card, Badge } from "@/components/ui";

export default function CartPage() {
  const { cart, cartTotal, cartCount, updateQuantity, removeFromCart } = useCart();
  const [dispatchInfo, setDispatchInfo] = useState<ReturnType<typeof getOrderDispatchInfo> | null>(null);

  useEffect(() => {
    setDispatchInfo(getOrderDispatchInfo());
  }, []);

  const freeShippingThreshold = FREE_SHIPPING_THRESHOLD;
  const freeShippingEligible = cartTotal >= freeShippingThreshold;
  const shippingFee = cartTotal === 0 || freeShippingEligible ? 0 : null;
  const total = cartTotal;

  return (
    <div className="py-10 sm:py-16 space-y-12">
      <Container size="lg">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-light pb-6 animate-fade-in-up">
          <div>
            <Badge variant="primary" size="sm">
              Your Selection
            </Badge>
            <h1 className="text-3xl font-serif font-bold text-ink-dark mt-1">
              Shopping Bag ({cartCount} {cartCount === 1 ? "Item" : "Items"})
            </h1>
          </div>

          <Link
            href="/shop"
            className="flex items-center gap-1.5 text-xs font-bold text-forest-700 hover:text-gold-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Continue Shopping</span>
          </Link>
        </div>

        {cart.length === 0 ? (
          /* Empty Bag State */
          <Card variant="elevated" padding="lg" className="text-center space-y-5 animate-fade-in-up my-8">
            <div className="w-16 h-16 rounded-full bg-cream-warm flex items-center justify-center mx-auto text-ink-subtle border border-border-light shadow-inner">
              <ShoppingBag className="w-8 h-8 opacity-50 text-gold-700" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="font-serif font-bold text-2xl text-ink-dark">Your bag is empty</h2>
              <p className="text-xs sm:text-sm text-ink-muted max-w-sm mx-auto">
                You have not added any handcrafted dry fruits or millet laddus yet.
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#B45309] to-[#C28833] hover:from-[#92400E] hover:to-[#78350F] text-white px-7 py-3 rounded-xl font-bold text-xs sm:text-sm shadow transition-all"
            >
              <span>Explore The Laddu Collection</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </Card>
        ) : (
          /* Cart With Items */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4">
            {/* Left Column: Items */}
            <div className="lg:col-span-7 space-y-4">
              {/* Free Shipping Banner */}
              <Card variant="outlined" padding="md" className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
                  <span className="flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    <span>
                      {freeShippingEligible
                        ? "🎉 You qualified for Free Express Delivery!"
                        : `Add ₹${freeShippingThreshold - cartTotal} more for Free Delivery`}
                    </span>
                  </span>
                  <span className="text-gold-700 font-bold">
                    {Math.min(100, Math.round((cartTotal / freeShippingThreshold) * 100))}%
                  </span>
                </div>
                <div className="w-full bg-border-mid rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-gold-500 to-forest h-2 rounded-full transition-all duration-300"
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
              </Card>

              {/* Cart Items List */}
              <div className="space-y-3">
                {cart.map((item) => (
                  <Card key={item.product.id} variant="outlined" padding="md" className="space-y-4">
                    <div className="flex gap-4">
                      {/* Product Thumbnail */}
                      <div className="w-20 h-20 rounded-xl overflow-hidden bg-cream-warm shrink-0 border border-border-light">
                        <img
                          src={item.product.image || `/products/${item.product.id}.jpg`}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = "/products/kas-dryfruit-almond-date.jpg";
                          }}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div>
                            <Badge variant="primary" size="sm">
                              {item.product.categoryLabel}
                            </Badge>
                            <h3 className="font-serif font-bold text-base text-ink-dark mt-1">
                              {item.product.name}
                            </h3>
                            <span className="text-xs text-ink-muted">{item.product.weight}</span>
                          </div>

                          <button
                            onClick={() => removeFromCart(item.product.id)}
                            className="p-1.5 text-ink-subtle hover:text-rose-600 transition-colors"
                            title="Remove laddu"
                            aria-label={`Remove ${item.product.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-border-light pt-3">
                      <div className="flex items-center gap-3 bg-surface-warm border border-border-mid rounded-xl px-3 py-1.5">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="p-0.5 text-ink-light hover:text-ink-dark font-bold"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold text-ink-dark w-6 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="p-0.5 text-ink-light hover:text-ink-dark font-bold"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="font-serif font-bold text-lg text-ink-dark">
                          ₹{item.product.price * item.quantity}
                        </span>
                        <span className="text-[10px] text-ink-muted block">
                          (₹{item.product.price} each)
                        </span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            {/* Right Column: Order Summary Card */}
            <div className="lg:col-span-5">
              <Card variant="elevated" padding="lg" className="space-y-6 sticky top-28">
                <h3 className="font-serif font-bold text-lg text-ink-dark border-b border-border-light pb-3">
                  Order Summary
                </h3>

                <div className="space-y-3 text-xs text-ink-muted">
                  <div className="flex justify-between">
                    <span>Subtotal ({cartCount} items)</span>
                    <span className="font-semibold text-ink-dark">₹{cartTotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Kitchen Express Dispatch</span>
                    <span className="font-semibold text-forest-700">
                      {shippingFee === 0 ? "FREE" : "Calculated by destination"}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-serif font-bold text-ink-dark pt-3 border-t border-border-light">
                    <span>Estimated Total</span>
                    <span className="text-gold-600 font-serif">
                      ₹{total}
                      {shippingFee === null && (
                        <span className="text-[10px] font-sans font-normal text-ink-muted block text-right">
                          + destination delivery
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 text-[11px] text-amber-900 flex items-start gap-2">
                  <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong>Dispatch &amp; Cut-Off:</strong> {dispatchInfo?.dynamicStatusMessage || "Freshly prepared daily with 12:00 PM IST cut-off."} (No instant/same-day dispatch.)
                  </span>
                </div>

                <div className="space-y-3 pt-2">
                  <Link
                    href="/checkout"
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#B45309] via-[#C28833] to-[#92400E] hover:from-[#92400E] hover:to-[#78350F] text-white py-3.5 rounded-xl font-bold text-sm shadow-md transition-all"
                  >
                    <span>Proceed to Delivery &amp; Payment</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>

                  <div className="flex items-center justify-center gap-2 text-xs text-ink-subtle">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    <span>Pure Desi Cow Ghee • Secure Dispatch</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
