import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken } from "@/lib/auth";
import { getExpenses, createExpense, updateExpense, deleteExpense } from "@/lib/db";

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
    const expenses = await getExpenses();
    return NextResponse.json({ success: true, count: expenses.length, expenses });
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
    if (!body?.title?.trim() || typeof body?.amount !== "number" || body.amount <= 0) {
      return NextResponse.json(
        { success: false, error: "Expense title and a positive amount are required." },
        { status: 400 }
      );
    }

    const expense = await createExpense(body);
    return NextResponse.json({ success: true, expense }, { status: 201 });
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
      return NextResponse.json({ success: false, error: "Expense id and updates are required." }, { status: 400 });
    }

    const updated = await updateExpense(id, updates);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Expense not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true, expense: updated });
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
      return NextResponse.json({ success: false, error: "Expense id is required." }, { status: 400 });
    }

    const deleted = await deleteExpense(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Expense not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true, id });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
