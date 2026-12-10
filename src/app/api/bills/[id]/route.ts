import { NextResponse } from "next/server";
import { getBillById, updateBill } from "@/lib/db";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const bill = await getBillById(id);
    if (!bill) {
      return NextResponse.json({ success: false, error: "Invoice / Bill not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true, bill });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const { razorpayOrderId, razorpayPaymentId } = body || {};

    if (!razorpayOrderId || !razorpayPaymentId) {
      return NextResponse.json(
        { success: false, error: "Verified Razorpay payment details are required." },
        { status: 400 }
      );
    }

    const updated = await updateBill(id, {
      status: "Paid",
      paymentMethod: "upi",
      razorpayOrderId,
      razorpayPaymentId,
    });

    if (!updated) {
      return NextResponse.json({ success: false, error: "Invoice / Bill not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, bill: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
