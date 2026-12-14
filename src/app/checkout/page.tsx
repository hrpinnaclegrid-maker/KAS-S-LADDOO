"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  Truck,
  MessageCircle,
  AlertCircle,
  Loader2,
  Copy,
  ArrowRight,
  ShoppingBag,
  User,
  Mail,
  MapPin,
  Phone,
  CreditCard,
  Clock,
} from "lucide-react";
import { getOrderDispatchInfo } from "@/lib/bookingCutoff";
import { calculateShipping, isValidIndianPincode } from "@/lib/shipping";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { useCart } from "@/context/CartContext";
import { openRazorpayCheckout } from "@/lib/razorpay";
import { CustomerOrder } from "@/types";
import confetti from "canvas-confetti";
import { Container, Section, Button, Input, Textarea, Card, CardContent, Badge } from "@/components/ui";

export default function CheckoutPage() {
  const { cart, cartTotal, clearCart } = useCart();

  const [formData, setFormData] = useState({
    customerName: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    pincode: "",
    paymentMethod: "upi" as const,
    orderNotes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<CustomerOrder | null>(null);
  const [copied, setCopied] = useState(false);
  const [dispatchInfo, setDispatchInfo] = useState<ReturnType<typeof getOrderDispatchInfo> | null>(null);

  useEffect(() => {
    setDispatchInfo(getOrderDispatchInfo());
  }, []);

  const shippingInfo = calculateShipping({
    pincode: formData.pincode,
    city: formData.city,
    subtotal: cartTotal,
  });
  const shippingFee = shippingInfo.fee;
  const totalAmount = cartTotal + shippingFee;

  const createFinalOrder = async (paymentMeta?: { razorpayOrderId: string; razorpayPaymentId: string }) => {
    const payload = {
      customerName: formData.customerName.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      address: formData.address.trim(),
      city: formData.city.trim(),
      pincode: formData.pincode.trim(),
      items: cart.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
      })),
      subtotal: cartTotal,
      shippingFee,
      totalAmount,
      paymentMethod: formData.paymentMethod,
      paymentStatus: paymentMeta ? "Paid" : "Pending",
      razorpayOrderId: paymentMeta?.razorpayOrderId,
      razorpayPaymentId: paymentMeta?.razorpayPaymentId,
      orderNotes: formData.orderNotes.trim(),
    };

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Failed to confirm order.");
    }

    setPlacedOrder(data.order);
    clearCart();
    try {
      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#D4AF37", "#10B981", "#C28833", "#F59E0B"],
      });
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.customerName.trim() || !formData.phone.trim() || !formData.address.trim() || !formData.city.trim() || !formData.pincode.trim()) {
      setError("Please complete your name, contact phone, delivery address, city, and pincode.");
      return;
    }

    if (!isValidIndianPincode(formData.pincode)) {
      setError("Please enter a valid 6-digit Indian pincode so we can calculate your destination delivery charges.");
      return;
    }

    if (cart.length === 0) {
      setError("Your shopping bag is empty.");
      return;
    }

    setLoading(true);

    try {
      await openRazorpayCheckout({
        amount: totalAmount,
        receipt: `ord_${Date.now()}`,
        description: `KAS Laddu Order (${cart.length} item${cart.length > 1 ? "s" : ""})`,
        prefill: {
          name: formData.customerName.trim(),
          email: formData.email.trim() || undefined,
          contact: formData.phone.trim(),
        },
        notes: {
          city: formData.city.trim(),
          pincode: formData.pincode.trim(),
        },
        onSuccess: async (paymentMeta) => {
          try {
            await createFinalOrder(paymentMeta);
          } catch (err: any) {
            setError(err.message || "Payment succeeded but order saving failed. Please contact support.");
          } finally {
            setLoading(false);
          }
        },
        onError: (msg) => {
          setError(msg);
          setLoading(false);
        },
        onDismiss: () => {
          setLoading(false);
        },
      });
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred. Please try again.");
      setLoading(false);
    }
  };

  const handleCopyId = () => {
    if (placedOrder) {
      navigator.clipboard.writeText(placedOrder.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="py-10 sm:py-16 space-y-12">
      <Container size="lg">
        {placedOrder ? (
          /* Order Confirmed Screen */
          <div className="bg-white rounded-2xl p-8 sm:p-14 border border-border-light shadow-xl text-center space-y-6 animate-fade-in-up">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
            </div>

            <div className="space-y-1">
              <Badge variant="success" size="md">
                Order Successfully Received
              </Badge>
              <h1 className="font-serif font-bold text-2xl sm:text-3xl text-ink-dark">
                Thank You, {placedOrder.customerName}!
              </h1>
              <p className="text-xs sm:text-sm text-ink-muted max-w-md mx-auto">
                Our kitchen has received your order and will begin slow-roasting your fresh batch using pure desi cow ghee.
              </p>
            </div>

            {/* Tracking ID Box */}
            <Card variant="outlined" padding="md" className="max-w-md mx-auto flex items-center justify-between">
              <div className="text-left">
                <span className="text-[10px] text-ink-muted uppercase font-bold tracking-wider block">
                  Your Order Tracking ID
                </span>
                <span className="font-mono font-bold text-xl text-ink-dark">{placedOrder.id}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={handleCopyId}>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copied ? "Copied!" : "Copy"}</span>
              </Button>
            </Card>

            {/* Order Details Brief */}
            <Card variant="default" padding="md" className="max-w-md mx-auto text-left text-xs space-y-2.5">
              <span className="font-bold text-ink-dark block border-b border-border-light pb-1.5">
                Order Items ({placedOrder.items.length})
              </span>
              <div className="space-y-1 text-ink-muted">
                {placedOrder.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>{it.productName} × {it.quantity}</span>
                    <span className="font-bold text-ink-dark">₹{it.price * it.quantity}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between pt-2 border-t border-border-light font-serif font-bold text-base text-ink-dark">
                <span>Total Amount:</span>
                <span className="text-gold-600">₹{placedOrder.totalAmount}</span>
              </div>
              <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-2.5 text-[11px] text-amber-900 flex items-start gap-2 mt-2">
                <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Estimated Dispatch:</strong> {dispatchInfo?.dynamicStatusMessage || "Freshly prepared daily with 12:00 PM IST cut-off."}
                </span>
              </div>
            </Card>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 max-w-md mx-auto">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Namaste Dr. KAS'S Team! 🙏 I placed order #${placedOrder.id} for ₹${placedOrder.totalAmount}. Please notify me when fresh batch is dispatched!`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-2xl font-bold text-xs sm:text-sm shadow-md transition-all active:translate-y-0 hover:-translate-y-0.5"
                style={{
                  backgroundColor: "#25D366",
                  color: "#FFFFFF",
                  boxShadow: "0 4px 14px rgba(37, 211, 102, 0.35)",
                }}
              >
                <WhatsAppIcon className="w-5 h-5 fill-white text-white shrink-0" />
                <span style={{ color: "#FFFFFF" }}>Confirm on WhatsApp</span>
              </a>

              <Link
                href={`/track?id=${placedOrder.id}`}
                className="w-full flex items-center justify-center gap-2 bg-forest hover:bg-forest-deep text-white py-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all shadow-sm"
              >
                <Truck className="w-4 h-4 text-gold-300" aria-hidden="true" />
                <span>Track Live Status</span>
              </Link>
            </div>
          </div>
        ) : (
          /* Checkout Form */
          <div className="space-y-8">
            <div className="text-center space-y-2 animate-fade-in-up">
              <Badge variant="primary" size="md">
                Frictionless Checkout
              </Badge>
              <h1 className="text-3xl font-serif font-bold text-ink-dark">
                Delivery Details & Payment
              </h1>
            </div>

            <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 sm:p-10 border border-border-light shadow-sm space-y-8">
              <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-0.5">
                  <div className="font-bold">Order Cut-Off &amp; 24-Hour Fresh Dispatch Policy</div>
                  <div>
                    {dispatchInfo?.dynamicStatusMessage || "Freshly prepared daily."} Daily cut-off is <strong>12:00 PM (1200 hrs IST)</strong> — no instant or same-day dispatch.
                  </div>
                </div>
              </div>

              {error && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs flex items-center gap-2 animate-fade-in" role="alert">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              {/* Customer Details */}
              <div className="space-y-4">
                <h3 className="font-serif font-bold text-base text-ink-dark border-b border-border-light pb-2 flex items-center gap-2">
                  <User className="w-4 h-4 text-gold-600" aria-hidden="true" />
                  1. Recipient Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name *"
                    required
                    placeholder="e.g. Priya Sharma"
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    leftIcon={<User className="w-4 h-4" />}
                  />
                  <Input
                    label="WhatsApp Phone Number *"
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    leftIcon={<Phone className="w-4 h-4" />}
                  />
                </div>

                <Input
                  label="Email Address (Optional)"
                  type="email"
                  placeholder="priya@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  leftIcon={<Mail className="w-4 h-4" />}
                />
              </div>

              {/* Delivery Address */}
              <div className="space-y-4">
                <h3 className="font-serif font-bold text-base text-ink-dark border-b border-border-light pb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gold-600" aria-hidden="true" />
                  2. Delivery Destination
                </h3>
                <Textarea
                  label="Complete Street Address *"
                  required
                  placeholder="Flat/House number, Apartment/Society, Landmark"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  rows={2}
                />

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="City / Town *"
                    required
                    placeholder="e.g. New Delhi"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    leftIcon={<MapPin className="w-4 h-4" />}
                  />
                  <Input
                    label="Pincode *"
                    required
                    maxLength={6}
                    placeholder="e.g. 110025"
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })}
                  />
                </div>

                <div className="bg-surface-warm border border-border-mid rounded-xl p-3.5 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="flex items-center gap-2 text-ink-dark">
                    <Truck className="w-4 h-4 text-gold-600 shrink-0" aria-hidden="true" />
                    {shippingInfo.isDestinationResolved ? (
                      <span>
                        Destination Zone: <strong>{shippingInfo.zoneLabel}</strong>
                        {shippingInfo.estimatedDays ? ` • Est. ${shippingInfo.estimatedDays}` : ""}
                      </span>
                    ) : (
                      <span className="text-ink-muted">
                        Enter your 6-digit pincode or city to calculate destination delivery charges.
                      </span>
                    )}
                  </div>
                  <span className="font-bold text-forest-700 shrink-0">
                    {shippingInfo.isDestinationResolved
                      ? shippingInfo.isFreeShipping
                        ? "FREE (Order ≥ ₹2,500)"
                        : `Delivery: ₹${shippingFee}`
                      : "Pending destination"}
                  </span>
                </div>

                <Input
                  label="Gift Note / Kitchen Instructions (Optional)"
                  placeholder="e.g. Gift packing for grandparents, please add a warm greeting note"
                  value={formData.orderNotes}
                  onChange={(e) => setFormData({ ...formData, orderNotes: e.target.value })}
                />
              </div>

              {/* Payment Method */}
              <div className="space-y-4">
                <h3 className="font-serif font-bold text-base text-ink-dark border-b border-border-light pb-2 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-gold-600" aria-hidden="true" />
                  3. Online Payment
                </h3>
                <div className="p-4 rounded-xl border border-gold-500 bg-amber-50/70 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="upi"
                      checked={true}
                      readOnly
                      className="accent-gold-600"
                    />
                    <div>
                      <span className="font-bold text-ink-dark block text-sm">
                        Instant UPI / QR Code / Cards
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        Prepaid orders only • Cash on Delivery is not available
                      </span>
                    </div>
                  </div>
                  <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
                </div>
              </div>

              {/* Total & Confirm Button */}
              <div className="pt-4 border-t border-border-light space-y-4">
                <div className="text-xs text-ink-muted space-y-1.5 bg-surface-warm p-3.5 rounded-xl border border-border-light">
                  <div className="flex justify-between">
                    <span>Items Subtotal</span>
                    <span className="font-semibold text-ink-dark">₹{cartTotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>
                      Delivery Charges
                      {shippingInfo.isDestinationResolved ? ` (${shippingInfo.zoneLabel})` : ""}
                    </span>
                    <span className="font-semibold text-forest-700">
                      {!shippingInfo.isDestinationResolved
                        ? "Enter pincode"
                        : shippingFee === 0
                        ? "FREE"
                        : `₹${shippingFee}`}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <span className="text-[11px] text-ink-muted block font-semibold">Total Payable</span>
                    <span className="font-serif font-bold text-2xl text-gold-600">₹{totalAmount}</span>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    fullWidth={true}
                    disabled={loading || cart.length === 0}
                    isLoading={loading}
                    leftIcon={loading ? null : <CheckCircle2 className="w-4 h-4" />}
                  >
                    {loading ? "Confirming Order..." : `Pay & Place Order (₹${totalAmount})`}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        )}
      </Container>
    </div>
  );
}