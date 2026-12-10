"use client";

declare global {
  interface Window {
    Razorpay?: any;
  }
}

export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export interface RazorpayCheckoutParams {
  amount: number; // in INR
  receipt?: string;
  description: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  onSuccess: (payment: { razorpayOrderId: string; razorpayPaymentId: string }) => void | Promise<void>;
  onError: (message: string) => void;
  onDismiss?: () => void;
}

export async function openRazorpayCheckout(params: RazorpayCheckoutParams) {
  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    params.onError("Could not load Razorpay Checkout. Please check your internet connection.");
    return;
  }

  const orderRes = await fetch("/api/razorpay/order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: params.amount,
      receipt: params.receipt,
      notes: params.notes,
    }),
  });
  const orderData = await orderRes.json();

  if (!orderRes.ok || !orderData.success) {
    params.onError(orderData.error || "Unable to initialize Razorpay payment.");
    return;
  }

  const rzp = new window.Razorpay({
    key: orderData.keyId,
    amount: orderData.amount,
    currency: orderData.currency || "INR",
    name: "KAS Nourish & Nurture Foods",
    description: params.description,
    order_id: orderData.orderId,
    prefill: params.prefill,
    notes: params.notes,
    theme: {
      color: "#1C3D2B",
    },
    modal: {
      ondismiss: () => {
        if (params.onDismiss) params.onDismiss();
      },
    },
    handler: async (response: any) => {
      try {
        const verifyRes = await fetch("/api/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          }),
        });
        const verifyData = await verifyRes.json();
        if (!verifyRes.ok || !verifyData.verified) {
          params.onError(verifyData.error || "Payment verification failed.");
          return;
        }
        await params.onSuccess({
          razorpayOrderId: verifyData.razorpayOrderId,
          razorpayPaymentId: verifyData.razorpayPaymentId,
        });
      } catch (err: any) {
        params.onError(err.message || "Error verifying payment.");
      }
    },
  });

  rzp.on("payment.failed", (resp: any) => {
    params.onError(resp?.error?.description || "Payment failed. Please try again.");
  });

  rzp.open();
}
