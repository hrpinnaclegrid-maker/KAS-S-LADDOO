import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(request: Request) {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keySecret) {
      return NextResponse.json(
        { success: false, error: "Razorpay secret is not configured in .env.local." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { success: false, error: "Missing Razorpay payment verification fields." },
        { status: 400 }
      );
    }

    const expected = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigBuf = Buffer.from(String(razorpay_signature), "utf8");
    const expBuf = Buffer.from(expected, "utf8");

    const isValid = sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
    if (!isValid) {
      return NextResponse.json(
        { success: false, verified: false, error: "Invalid payment signature." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      verified: true,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Payment verification error." },
      { status: 500 }
    );
  }
}
