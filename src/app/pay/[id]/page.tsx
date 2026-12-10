"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Printer,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import { CustomerBill } from "@/types";
import { BRAND_CONFIG } from "@/config/brand";
import { openRazorpayCheckout } from "@/lib/razorpay";
import { Container, Card, Button, Badge } from "@/components/ui";

function PayBillContent() {
  const params = useParams();
  const billId = params?.id as string;

  const [bill, setBill] = useState<CustomerBill | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!billId) return;
    fetch(`/api/bills/${encodeURIComponent(billId)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.bill) {
          setBill(data.bill);
        } else {
          setError(data.error || "Invoice / Bill not found.");
        }
      })
      .catch((err) => setError(err.message || "Error loading invoice."))
      .finally(() => setLoading(false));
  }, [billId]);

  const handlePayNow = async () => {
    if (!bill || bill.status === "Paid") return;
    setError(null);
    setPaying(true);

    try {
      await openRazorpayCheckout({
        amount: bill.totalAmount,
        receipt: bill.billNumber,
        description: `${bill.billType === "PI" ? "Proforma Invoice" : "Bill"} ${bill.billNumber}`,
        prefill: {
          name: bill.customerName,
          email: bill.email,
          contact: bill.phone,
        },
        notes: {
          billId: bill.id,
          billNumber: bill.billNumber,
        },
        onSuccess: async (paymentMeta) => {
          try {
            const res = await fetch(`/api/bills/${encodeURIComponent(bill.id)}`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(paymentMeta),
            });
            const data = await res.json();
            if (data.success && data.bill) {
              setBill(data.bill);
            } else {
              setError(data.error || "Payment verified, but invoice status update failed.");
            }
          } catch (err: any) {
            setError(err.message || "Error updating invoice after payment.");
          } finally {
            setPaying(false);
          }
        },
        onError: (msg) => {
          setError(msg);
          setPaying(false);
        },
        onDismiss: () => {
          setPaying(false);
        },
      });
    } catch (err: any) {
      setError(err.message || "Unable to launch Razorpay.");
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-forest" />
      </div>
    );
  }

  if (!bill) {
    return (
      <Container className="py-16 max-w-xl text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-600 mx-auto" />
        <h1 className="font-serif font-bold text-2xl text-ink-dark">Invoice Not Found</h1>
        <p className="text-sm text-ink-muted">{error || "This invoice link may be invalid or removed."}</p>
        <Link href="/">
          <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Return Home
          </Button>
        </Link>
      </Container>
    );
  }

  return (
    <div className="py-10 sm:py-16">
      <Container className="max-w-3xl space-y-6">
        <Card variant="outlined" padding="lg" className="bg-white space-y-6 shadow-md">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between gap-4 border-b-2 border-[#C28833] pb-4">
            <div>
              <h1 className="font-serif font-bold text-2xl text-[#1C3D2B]">{BRAND_CONFIG.name}</h1>
              <p className="text-xs text-ink-muted">{BRAND_CONFIG.address.full}</p>
              <p className="text-xs text-ink-muted">
                FSSAI Reg: {BRAND_CONFIG.fssai.regNo} &bull; {BRAND_CONFIG.contact.whatsappDisplay}
              </p>
            </div>
            <div className="sm:text-right space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-800">
                {bill.billType === "PI" ? "Proforma Invoice" : "Tax Invoice / Bill"}
              </div>
              <div className="font-serif font-bold text-xl text-ink-dark">{bill.billNumber}</div>
              <div className="text-xs text-ink-muted">Date: {bill.issueDate}</div>
              <Badge variant={bill.status === "Paid" ? "success" : "primary"} size="sm">
                {bill.status}
              </Badge>
            </div>
          </div>

          {/* Bill To */}
          <div className="bg-cream p-4 rounded-xl border border-border-light text-xs space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle">Bill To</div>
            <div className="font-bold text-sm text-ink-dark">{bill.customerName}</div>
            <div>
              {bill.address}
              {bill.city ? `, ${bill.city}` : ""}
              {bill.pincode ? ` - ${bill.pincode}` : ""}
            </div>
            <div>
              Phone: {bill.phone}
              {bill.email ? ` • ${bill.email}` : ""}
            </div>
          </div>

          {/* Line Items */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#1C3D2B] text-white">
                  <th className="text-left p-2.5">#</th>
                  <th className="text-left p-2.5">Item</th>
                  <th className="text-center p-2.5">Qty</th>
                  <th className="text-right p-2.5">Rate</th>
                  <th className="text-right p-2.5">Amount</th>
                </tr>
              </thead>
              <tbody>
                {bill.items.map((item, idx) => (
                  <tr key={idx} className="border-b border-border-light">
                    <td className="p-2.5">{idx + 1}</td>
                    <td className="p-2.5 font-medium">{item.name}</td>
                    <td className="p-2.5 text-center">{item.quantity}</td>
                    <td className="p-2.5 text-right">₹{item.unitPrice.toLocaleString("en-IN")}</td>
                    <td className="p-2.5 text-right font-semibold">₹{item.total.toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-64 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>₹{bill.subtotal.toLocaleString("en-IN")}</span>
              </div>
              {bill.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount:</span>
                  <span>-₹{bill.discount.toLocaleString("en-IN")}</span>
                </div>
              )}
              {bill.taxAmount > 0 && (
                <div className="flex justify-between">
                  <span>Tax ({bill.taxPercent}%):</span>
                  <span>₹{bill.taxAmount.toLocaleString("en-IN")}</span>
                </div>
              )}
              {bill.shippingFee > 0 && (
                <div className="flex justify-between">
                  <span>Shipping:</span>
                  <span>₹{bill.shippingFee.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t-2 border-ink-dark font-bold text-base text-ink-dark">
                <span>Total Amount:</span>
                <span>₹{bill.totalAmount.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Footer */}
          <div className="pt-4 border-t border-border-light flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
            {bill.status === "Paid" ? (
              <div className="flex items-center gap-2 text-emerald-700 text-sm font-bold">
                <CheckCircle2 className="w-5 h-5" />
                <span>
                  Paid {bill.razorpayPaymentId ? `(Ref: ${bill.razorpayPaymentId})` : ""}
                </span>
              </div>
            ) : bill.status === "Cancelled" ? (
              <span className="text-xs font-bold text-rose-700">This invoice has been cancelled.</span>
            ) : (
              <Button
                variant="primary"
                size="lg"
                onClick={handlePayNow}
                isLoading={paying}
                leftIcon={paying ? null : <CreditCard className="w-4 h-4" />}
                className="!bg-forest !text-white hover:!bg-forest-light w-full sm:w-auto"
              >
                {paying ? "Opening Razorpay..." : `Pay ₹${bill.totalAmount.toLocaleString("en-IN")} via Razorpay`}
              </Button>
            )}

            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.print()}
              leftIcon={<Printer className="w-4 h-4" />}
            >
              Print / Save PDF
            </Button>
          </div>

          <div className="text-[11px] text-ink-muted flex items-center gap-1.5 print:hidden">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Secured by Razorpay (UPI, Cards, Netbanking)</span>
          </div>
        </Card>
      </Container>
    </div>
  );
}

export default function PayBillPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-forest" />
        </div>
      }
    >
      <PayBillContent />
    </Suspense>
  );
}
