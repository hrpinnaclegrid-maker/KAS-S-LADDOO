import { NextResponse } from "next/server";

export async function GET() {
  const configured = Boolean(
    process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim()
  );
  return NextResponse.json({
    success: true,
    configured,
  });
}
