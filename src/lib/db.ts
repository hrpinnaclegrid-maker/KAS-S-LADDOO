import fs from "fs";
import path from "path";
import { DatabaseSchema, CustomerOrder, ConsultationBooking, LadduProduct, CustomerBill, BusinessExpense } from "@/types";
import { defaultDatabase } from "@/data/initialData";
import { getDb } from "./mongodb";

const DATA_DIR = path.join(process.cwd(), "src", "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

// Ensure local fallback data file exists
function ensureDbFile(): DatabaseSchema {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(defaultDatabase, null, 2), "utf-8");
      return defaultDatabase;
    }
    const content = fs.readFileSync(DB_FILE, "utf-8");
    if (!content.trim()) {
      fs.writeFileSync(DB_FILE, JSON.stringify(defaultDatabase, null, 2), "utf-8");
      return defaultDatabase;
    }
    return JSON.parse(content) as DatabaseSchema;
  } catch (error) {
    console.error("Error ensuring database file, falling back to default:", error);
    return defaultDatabase;
  }
}

export function getLocalDatabase(): DatabaseSchema {
  return ensureDbFile();
}

export function saveLocalDatabase(data: DatabaseSchema): boolean {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch (error) {
    console.error("Error saving local database:", error);
    return false;
  }
}

// -------------------------------------------------------------
// Products
// -------------------------------------------------------------
export async function getProducts(): Promise<LadduProduct[]> {
  try {
    const db = await getDb();
    if (db) {
      const items = await db.collection<LadduProduct>("products").find({}, { projection: { _id: 0 } }).toArray();
      if (items.length > 0) return items;
    }
  } catch (err) {
    console.error("MongoDB error fetching products:", err);
  }
  return getLocalDatabase().products || [];
}

export async function updateProduct(id: string, updates: Partial<LadduProduct>): Promise<LadduProduct | null> {
  let updatedProduct: LadduProduct | null = null;
  try {
    const db = await getDb();
    if (db) {
      await db.collection("products").updateOne({ id }, { $set: updates });
      updatedProduct = await db.collection<LadduProduct>("products").findOne({ id }, { projection: { _id: 0 } });
    }
  } catch (err) {
    console.error("MongoDB error updating product:", err);
  }

  // Update local file mirror
  const local = getLocalDatabase();
  const index = local.products.findIndex((p) => p.id === id);
  if (index !== -1) {
    local.products[index] = { ...local.products[index], ...updates };
    saveLocalDatabase(local);
    if (!updatedProduct) updatedProduct = local.products[index];
  }

  return updatedProduct;
}

export async function createProduct(product: LadduProduct): Promise<LadduProduct> {
  try {
    const db = await getDb();
    if (db) {
      await db.collection("products").insertOne({ ...product, _id: product.id } as any);
    }
  } catch (err) {
    console.error("MongoDB error creating product:", err);
  }

  const local = getLocalDatabase();
  local.products.unshift(product);
  saveLocalDatabase(local);
  return product;
}

export async function deleteProduct(id: string): Promise<boolean> {
  let deleted = false;
  try {
    const db = await getDb();
    if (db) {
      const res = await db.collection("products").deleteOne({ id });
      deleted = (res.deletedCount ?? 0) > 0;
    }
  } catch (err) {
    console.error("MongoDB error deleting product:", err);
  }

  const local = getLocalDatabase();
  const next = local.products.filter((p) => p.id !== id);
  if (next.length !== local.products.length) {
    local.products = next;
    saveLocalDatabase(local);
    deleted = true;
  }
  return deleted;
}

// -------------------------------------------------------------
// Orders
// -------------------------------------------------------------
export async function getOrders(): Promise<CustomerOrder[]> {
  try {
    const db = await getDb();
    if (db) {
      const orders = await db
        .collection<CustomerOrder>("orders")
        .find({}, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .toArray();
      return orders;
    }
  } catch (err) {
    console.error("MongoDB error fetching orders:", err);
  }
  return getLocalDatabase().orders || [];
}

export async function getOrderById(id: string): Promise<CustomerOrder | null> {
  const cleanId = id.trim().toUpperCase();
  try {
    const db = await getDb();
    if (db) {
      const order = await db.collection<CustomerOrder>("orders").findOne(
        {
          $or: [
            { id: { $regex: new RegExp(`^${cleanId}$`, "i") } },
            { phone: { $regex: cleanId.replace(/\D/g, "") } }
          ]
        },
        { projection: { _id: 0 } }
      );
      if (order) return order;
    }
  } catch (err) {
    console.error("MongoDB error fetching order by ID:", err);
  }

  const local = getLocalDatabase();
  return (
    local.orders.find(
      (o) => o.id.toUpperCase() === cleanId || o.phone.replace(/\D/g, "").includes(cleanId.replace(/\D/g, ""))
    ) || null
  );
}

export async function createOrder(
  orderData: Omit<CustomerOrder, "id" | "createdAt" | "status" | "statusHistory">
): Promise<CustomerOrder> {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const newId = `KAS-${randomSuffix}`;
  const now = new Date().toISOString();

  const newOrder: CustomerOrder = {
    ...orderData,
    id: newId,
    status: "Received",
    statusHistory: [
      {
        status: "Received",
        timestamp: now,
        note: "Order received by Dr. KAS’s kitchen"
      }
    ],
    createdAt: now
  };

  try {
    const db = await getDb();
    if (db) {
      await db.collection("orders").insertOne({ ...newOrder, _id: newId } as any);
    }
  } catch (err) {
    console.error("MongoDB error creating order:", err);
  }

  const local = getLocalDatabase();
  local.orders.unshift(newOrder);
  saveLocalDatabase(local);
  return newOrder;
}

export async function updateOrderStatus(
  id: string,
  status: CustomerOrder["status"],
  note?: string
): Promise<CustomerOrder | null> {
  const now = new Date().toISOString();
  const historyEntry = {
    status,
    timestamp: now,
    note: note || `Order status marked as ${status}`
  };

  let updatedOrder: CustomerOrder | null = null;
  try {
    const db = await getDb();
    if (db) {
      await db.collection("orders").updateOne(
        { id: { $regex: new RegExp(`^${id}$`, "i") } },
        {
          $set: { status },
          $push: { statusHistory: historyEntry } as any
        }
      );
      updatedOrder = await db
        .collection<CustomerOrder>("orders")
        .findOne({ id: { $regex: new RegExp(`^${id}$`, "i") } }, { projection: { _id: 0 } });
    }
  } catch (err) {
    console.error("MongoDB error updating order status:", err);
  }

  const local = getLocalDatabase();
  const order = local.orders.find((o) => o.id.toUpperCase() === id.toUpperCase());
  if (order) {
    order.status = status;
    order.statusHistory.push(historyEntry);
    saveLocalDatabase(local);
    if (!updatedOrder) updatedOrder = order;
  }

  return updatedOrder;
}

export async function deleteOrder(id: string): Promise<boolean> {
  let deleted = false;
  try {
    const db = await getDb();
    if (db) {
      const res = await db
        .collection("orders")
        .deleteOne({ id: { $regex: new RegExp(`^${id}$`, "i") } });
      deleted = (res.deletedCount ?? 0) > 0;
    }
  } catch (err) {
    console.error("MongoDB error deleting order:", err);
  }

  const local = getLocalDatabase();
  const next = local.orders.filter((o) => o.id.toUpperCase() !== id.toUpperCase());
  if (next.length !== local.orders.length) {
    local.orders = next;
    saveLocalDatabase(local);
    deleted = true;
  }

  return deleted;
}

// -------------------------------------------------------------
// Consultations
// -------------------------------------------------------------
export async function getConsultations(): Promise<ConsultationBooking[]> {
  try {
    const db = await getDb();
    if (db) {
      return await db
        .collection<ConsultationBooking>("consultations")
        .find({}, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .toArray();
    }
  } catch (err) {
    console.error("MongoDB error fetching consultations:", err);
  }
  return getLocalDatabase().consultations || [];
}

export async function createConsultation(
  bookingData: Omit<ConsultationBooking, "id" | "createdAt" | "status">
): Promise<ConsultationBooking> {
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  const newId = `CONS-${randomSuffix}`;
  const now = new Date().toISOString();

  const newBooking: ConsultationBooking = {
    ...bookingData,
    id: newId,
    status: "Pending Review",
    createdAt: now
  };

  try {
    const db = await getDb();
    if (db) {
      await db.collection("consultations").insertOne({ ...newBooking, _id: newId } as any);
    }
  } catch (err) {
    console.error("MongoDB error creating consultation:", err);
  }

  const local = getLocalDatabase();
  local.consultations.unshift(newBooking);
  saveLocalDatabase(local);
  return newBooking;
}

export async function updateConsultationStatus(
  id: string,
  status: ConsultationBooking["status"]
): Promise<ConsultationBooking | null> {
  let updatedBooking: ConsultationBooking | null = null;
  try {
    const db = await getDb();
    if (db) {
      await db
        .collection("consultations")
        .updateOne({ id: { $regex: new RegExp(`^${id}$`, "i") } }, { $set: { status } });
      updatedBooking = await db
        .collection<ConsultationBooking>("consultations")
        .findOne({ id: { $regex: new RegExp(`^${id}$`, "i") } }, { projection: { _id: 0 } });
    }
  } catch (err) {
    console.error("MongoDB error updating consultation status:", err);
  }

  const local = getLocalDatabase();
  const booking = local.consultations.find((c) => c.id.toUpperCase() === id.toUpperCase());
  if (booking) {
    booking.status = status;
    saveLocalDatabase(local);
    if (!updatedBooking) updatedBooking = booking;
  }

  return updatedBooking;
}

// -------------------------------------------------------------
// Bills & Proforma Invoices (PI)
// -------------------------------------------------------------
export async function getBills(): Promise<CustomerBill[]> {
  try {
    const db = await getDb();
    if (db) {
      const bills = await db
        .collection<CustomerBill>("bills")
        .find({}, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .toArray();
      return bills;
    }
  } catch (err) {
    console.error("MongoDB error fetching bills:", err);
  }
  return getLocalDatabase().bills || [];
}

export async function getBillById(id: string): Promise<CustomerBill | null> {
  try {
    const db = await getDb();
    if (db) {
      const bill = await db
        .collection<CustomerBill>("bills")
        .findOne({ id }, { projection: { _id: 0 } });
      if (bill) return bill;
    }
  } catch (err) {
    console.error("MongoDB error fetching bill:", err);
  }
  return (getLocalDatabase().bills || []).find((b) => b.id === id) || null;
}

export async function createBill(
  billData: Omit<CustomerBill, "id" | "createdAt" | "updatedAt">
): Promise<CustomerBill> {
  const now = new Date().toISOString();
  const id = `BILL-${Date.now().toString(36).toUpperCase()}-${Math.floor(10 + Math.random() * 90)}`;
  const newBill: CustomerBill = {
    ...billData,
    id,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const db = await getDb();
    if (db) {
      await db.collection("bills").insertOne({ ...newBill, _id: id } as any);
    }
  } catch (err) {
    console.error("MongoDB error creating bill:", err);
  }

  const local = getLocalDatabase();
  local.bills = [newBill, ...(local.bills || [])];
  saveLocalDatabase(local);
  return newBill;
}

export async function updateBill(
  id: string,
  updates: Partial<CustomerBill>
): Promise<CustomerBill | null> {
  const updatedAt = new Date().toISOString();
  const safeUpdates = { ...updates, updatedAt };
  delete (safeUpdates as any).id;
  delete (safeUpdates as any)._id;

  let updatedBill: CustomerBill | null = null;
  try {
    const db = await getDb();
    if (db) {
      await db.collection("bills").updateOne({ id }, { $set: safeUpdates });
      updatedBill = await db
        .collection<CustomerBill>("bills")
        .findOne({ id }, { projection: { _id: 0 } });
    }
  } catch (err) {
    console.error("MongoDB error updating bill:", err);
  }

  const local = getLocalDatabase();
  const list = local.bills || [];
  const idx = list.findIndex((b) => b.id === id);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...safeUpdates };
    local.bills = list;
    saveLocalDatabase(local);
    if (!updatedBill) updatedBill = list[idx];
  }

  return updatedBill;
}

export async function deleteBill(id: string): Promise<boolean> {
  let deleted = false;
  try {
    const db = await getDb();
    if (db) {
      const res = await db.collection("bills").deleteOne({ id });
      deleted = (res.deletedCount ?? 0) > 0;
    }
  } catch (err) {
    console.error("MongoDB error deleting bill:", err);
  }

  const local = getLocalDatabase();
  const list = local.bills || [];
  const next = list.filter((b) => b.id !== id);
  if (next.length !== list.length) {
    local.bills = next;
    saveLocalDatabase(local);
    deleted = true;
  }
  return deleted;
}

// -------------------------------------------------------------
// Business Expenses
// -------------------------------------------------------------
export async function getExpenses(): Promise<BusinessExpense[]> {
  try {
    const db = await getDb();
    if (db) {
      const expenses = await db
        .collection<BusinessExpense>("expenses")
        .find({}, { projection: { _id: 0 } })
        .sort({ date: -1, createdAt: -1 })
        .toArray();
      return expenses;
    }
  } catch (err) {
    console.error("MongoDB error fetching expenses:", err);
  }
  return getLocalDatabase().expenses || [];
}

export async function createExpense(
  expenseData: Omit<BusinessExpense, "id" | "createdAt" | "updatedAt">
): Promise<BusinessExpense> {
  const now = new Date().toISOString();
  const id = `EXP-${Date.now().toString(36).toUpperCase()}-${Math.floor(10 + Math.random() * 90)}`;
  const newExpense: BusinessExpense = {
    ...expenseData,
    id,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const db = await getDb();
    if (db) {
      await db.collection("expenses").insertOne({ ...newExpense, _id: id } as any);
    }
  } catch (err) {
    console.error("MongoDB error creating expense:", err);
  }

  const local = getLocalDatabase();
  local.expenses = [newExpense, ...(local.expenses || [])];
  saveLocalDatabase(local);
  return newExpense;
}

export async function updateExpense(
  id: string,
  updates: Partial<BusinessExpense>
): Promise<BusinessExpense | null> {
  const updatedAt = new Date().toISOString();
  const safeUpdates = { ...updates, updatedAt };
  delete (safeUpdates as any).id;
  delete (safeUpdates as any)._id;

  let updatedExpense: BusinessExpense | null = null;
  try {
    const db = await getDb();
    if (db) {
      await db.collection("expenses").updateOne({ id }, { $set: safeUpdates });
      updatedExpense = await db
        .collection<BusinessExpense>("expenses")
        .findOne({ id }, { projection: { _id: 0 } });
    }
  } catch (err) {
    console.error("MongoDB error updating expense:", err);
  }

  const local = getLocalDatabase();
  const list = local.expenses || [];
  const idx = list.findIndex((e) => e.id === id);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...safeUpdates };
    local.expenses = list;
    saveLocalDatabase(local);
    if (!updatedExpense) updatedExpense = list[idx];
  }

  return updatedExpense;
}

export async function deleteExpense(id: string): Promise<boolean> {
  let deleted = false;
  try {
    const db = await getDb();
    if (db) {
      const res = await db.collection("expenses").deleteOne({ id });
      deleted = (res.deletedCount ?? 0) > 0;
    }
  } catch (err) {
    console.error("MongoDB error deleting expense:", err);
  }

  const local = getLocalDatabase();
  const list = local.expenses || [];
  const next = list.filter((e) => e.id !== id);
  if (next.length !== list.length) {
    local.expenses = next;
    saveLocalDatabase(local);
    deleted = true;
  }
  return deleted;
}
