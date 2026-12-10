import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken } from "@/lib/auth";
import { getBills, createBill, updateBill, deleteBill } from "@/lib/db";

async function checkAdminAuth(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("kas_session")?.value;
  const authHeader = request.headers.get("authorization");
  const sessionToken = token || (authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : null);

  if (!sessionToken) return null;
  const user = verifySessionToken(sessionToken);
  if (!user || user.role !== "admin") return null;
  return user;
}

export async function GET(request: Request) {
  try {
    const admin = await checkAdminAuth(request);
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized. Admin privileges required." }, { status: 403 });
    }
    const bills = await getBills();
    return NextResponse.json({ success: true, count: bills.length, bills });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await checkAdminAuth(request);
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized. Admin privileges required." }, { status: 403 });
    }

    const body = await request.json();
    if (!body?.customerName?.trim() || !Array.isArray(body?.items) || body.items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Customer name and at least one line item are required." },
        { status: 400 }
      );
    }

    const bill = await createBill(body);
    return NextResponse.json({ success: true, bill }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const admin = await checkAdminAuth(request);
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized. Admin privileges required." }, { status: 403 });
    }

    const body = await request.json();
    const { id, updates } = body;
    if (!id || !updates) {
      return NextResponse.json({ success: false, error: "Bill id and updates are required." }, { status: 400 });
    }

    const updated = await updateBill(id, updates);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Bill not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true, bill: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await checkAdminAuth(request);
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized. Admin privileges required." }, { status: 403 });
    }

    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Bill id is required." }, { status: 400 });
    }

    const deleted = await deleteBill(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Bill not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true, id });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
