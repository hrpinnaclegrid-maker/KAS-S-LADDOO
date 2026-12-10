import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

    if (!keyId || !keySecret) {
      return NextResponse.json(
        {
          success: false,
          configured: false,
          error: "Razorpay keys are not configured yet. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local.",
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const amountInRupees = Number(body?.amount);
    if (!amountInRupees || amountInRupees <= 0) {
      return NextResponse.json(
        { success: false, error: "A valid positive amount in INR is required." },
        { status: 400 }
      );
    }

    const amountPaise = Math.round(amountInRupees * 100);
    const receipt = String(body?.receipt || `kas_${Date.now()}`).slice(0, 40);
    const notes = body?.notes && typeof body.notes === "object" ? body.notes : {};

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt,
        notes,
      }),
    });

    const rzpData = await rzpRes.json();
    if (!rzpRes.ok || !rzpData?.id) {
      return NextResponse.json(
        {
          success: false,
          error: rzpData?.error?.description || "Failed to create Razorpay order.",
        },
        { status: rzpRes.status || 500 }
      );
    }

    return NextResponse.json({
      success: true,
      orderId: rzpData.id,
      amount: rzpData.amount,
      currency: rzpData.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() || keyId,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Error creating Razorpay order." },
      { status: 500 }
    );
  }
}
