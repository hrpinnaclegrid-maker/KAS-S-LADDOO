"use client";

import React, { useState, useMemo } from "react";
import {
  TrendingUp,
  TrendingDown,
  IndianRupee,
  Plus,
  Pencil,
  Trash2,
  X,
  Calendar,
  PieChart,
  Printer,
  Download,
} from "lucide-react";
import {
  CustomerOrder,
  CustomerBill,
  BusinessExpense,
  ExpenseCategory,
} from "@/types";
import { downloadCsv } from "@/lib/csv";
import { Card, Button, Input, Badge } from "@/components/ui";

interface SalesRevenueTabProps {
  orders: CustomerOrder[];
  bills: CustomerBill[];
  expenses: BusinessExpense[];
  setExpenses: React.Dispatch<React.SetStateAction<BusinessExpense[]>>;
}

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Raw Materials",
  "Packaging",
  "Shipping & Delivery",
  "Kitchen & Utilities",
  "Marketing",
  "Staff & Labor",
  "Other",
];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function SalesRevenueTab({
  orders,
  bills,
  expenses,
  setExpenses,
}: SalesRevenueTabProps) {
  const [datePreset, setDatePreset] = useState<"all" | "this-month" | "last-30" | "custom">("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Expense Modal
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<BusinessExpense | null>(null);
  const [expTitle, setExpTitle] = useState("");
  const [expCategory, setExpCategory] = useState<ExpenseCategory>("Raw Materials");
  const [expAmount, setExpAmount] = useState<number>(0);
  const [expDate, setExpDate] = useState(todayISO());
  const [expVendor, setExpVendor] = useState("");
  const [expPayment, setExpPayment] = useState<"upi" | "cash" | "bank_transfer" | "card">("upi");
  const [expNotes, setExpNotes] = useState("");
  const [expSubmitting, setExpSubmitting] = useState(false);

  const inRange = (isoDateOrTimestamp: string) => {
    const d = isoDateOrTimestamp.slice(0, 10);
    if (datePreset === "all") return true;
    const now = new Date();
    if (datePreset === "this-month") {
      const prefix = now.toISOString().slice(0, 7);
      return d.startsWith(prefix);
    }
    if (datePreset === "last-30") {
      const cutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      return d >= cutoff;
    }
    if (datePreset === "custom") {
      if (fromDate && d < fromDate) return false;
      if (toDate && d > toDate) return false;
      return true;
    }
    return true;
  };

  // Filtered datasets
  const activeOrders = useMemo(
    () => orders.filter((o) => o.status !== "Cancelled" && inRange(o.createdAt)),
    [orders, datePreset, fromDate, toDate]
  );

  const paidBills = useMemo(
    () => bills.filter((b) => b.status === "Paid" && inRange(b.issueDate)),
    [bills, datePreset, fromDate, toDate]
  );

  const pendingBills = useMemo(
    () => bills.filter((b) => (b.status === "Draft" || b.status === "Sent") && inRange(b.issueDate)),
    [bills, datePreset, fromDate, toDate]
  );

  const filteredExpenses = useMemo(
    () => expenses.filter((e) => inRange(e.date)),
    [expenses, datePreset, fromDate, toDate]
  );

  // Totals
  const ordersRevenue = useMemo(
    () => activeOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0),
    [activeOrders]
  );
  const billsRevenue = useMemo(
    () => paidBills.reduce((s, b) => s + Number(b.totalAmount || 0), 0),
    [paidBills]
  );
  const totalRevenue = ordersRevenue + billsRevenue;

  const pendingReceivables = useMemo(
    () => pendingBills.reduce((s, b) => s + Number(b.totalAmount || 0), 0),
    [pendingBills]
  );

  const totalExpenses = useMemo(
    () => filteredExpenses.reduce((s, e) => s + Number(e.amount || 0), 0),
    [filteredExpenses]
  );

  const netProfitLoss = totalRevenue - totalExpenses;
  const isProfit = netProfitLoss >= 0;
  const profitMarginPct = totalRevenue > 0 ? ((netProfitLoss / totalRevenue) * 100).toFixed(1) : "0.0";

  // Product-wise breakdown
  const productBreakdown = useMemo(() => {
    const map: Record<string, { name: string; qty: number; revenue: number }> = {};
    for (const o of activeOrders) {
      for (const item of o.items) {
        const key = item.productName;
        if (!map[key]) map[key] = { name: key, qty: 0, revenue: 0 };
        map[key].qty += Number(item.quantity || 0);
        map[key].revenue += Number(item.quantity || 0) * Number(item.price || 0);
      }
    }
    for (const b of paidBills) {
      for (const item of b.items) {
        const key = item.name;
        if (!map[key]) map[key] = { name: key, qty: 0, revenue: 0 };
        map[key].qty += Number(item.quantity || 0);
        map[key].revenue += Number(item.total || 0);
      }
    }
    return Object.values(map).sort((a, b) => b.revenue - a.revenue);
  }, [activeOrders, paidBills]);

  // Expense category breakdown
  const expenseByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const e of filteredExpenses) {
      map[e.category] = (map[e.category] || 0) + Number(e.amount || 0);
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [filteredExpenses]);

  // Payment method revenue breakdown
  const revenueByPayment = useMemo(() => {
    const map: Record<string, number> = {};
    for (const o of activeOrders) {
      const m = (o.paymentMethod || "other").toUpperCase();
      map[m] = (map[m] || 0) + Number(o.totalAmount || 0);
    }
    for (const b of paidBills) {
      const m = (b.paymentMethod || "other").replace("_", " ").toUpperCase();
      map[m] = (map[m] || 0) + Number(b.totalAmount || 0);
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [activeOrders, paidBills]);

  const handleExportFinanceCsv = () => {
    const rows: (string | number)[][] = [
      ["SUMMARY", "Orders Revenue", ordersRevenue],
      ["SUMMARY", "Paid Bills Revenue", billsRevenue],
      ["SUMMARY", "Total Sales Revenue", totalRevenue],
      ["SUMMARY", "Total Expenses", totalExpenses],
      ["SUMMARY", isProfit ? "Net Profit" : "Net Loss", netProfitLoss],
      ["SUMMARY", "Profit Margin (%)", profitMarginPct],
      ["", "", ""],
    ];
    for (const e of filteredExpenses) {
      rows.push([`EXPENSE (${e.date})`, `${e.title} [${e.category}]`, -e.amount]);
    }
    downloadCsv(`kas-pnl-report-${todayISO()}.csv`, ["Type", "Description", "Amount (INR)"], rows);
  };

  // Open Expense Modal
  const openAddExpense = () => {
    setEditingExpense(null);
    setExpTitle("");
    setExpCategory("Raw Materials");
    setExpAmount(0);
    setExpDate(todayISO());
    setExpVendor("");
    setExpPayment("upi");
    setExpNotes("");
    setIsExpenseModalOpen(true);
  };

  const openEditExpense = (exp: BusinessExpense) => {
    setEditingExpense(exp);
    setExpTitle(exp.title);
    setExpCategory(exp.category);
    setExpAmount(exp.amount);
    setExpDate(exp.date);
    setExpVendor(exp.vendor || "");
    setExpPayment(exp.paymentMethod || "upi");
    setExpNotes(exp.notes || "");
    setIsExpenseModalOpen(true);
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle.trim() || expAmount <= 0) {
      alert("Please enter an expense title and a positive amount.");
      return;
    }
    setExpSubmitting(true);
    const payload = {
      title: expTitle.trim(),
      category: expCategory,
      amount: Number(expAmount),
      date: expDate,
      vendor: expVendor.trim() || undefined,
      paymentMethod: expPayment,
      notes: expNotes.trim() || undefined,
    };

    try {
      if (editingExpense) {
        const res = await fetch("/api/expenses", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingExpense.id, updates: payload }),
        });
        const data = await res.json();
        if (data.success && data.expense) {
          setExpenses((prev) => prev.map((x) => (x.id === editingExpense.id ? data.expense : x)));
          setIsExpenseModalOpen(false);
        } else {
          alert(data.error || "Failed to update expense.");
        }
      } else {
        const res = await fetch("/api/expenses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.success && data.expense) {
          setExpenses((prev) => [data.expense, ...prev]);
          setIsExpenseModalOpen(false);
        } else {
          alert(data.error || "Failed to add expense.");
        }
      }
    } catch (err: any) {
      alert(err.message || "Error saving expense.");
    } finally {
      setExpSubmitting(false);
    }
  };

  const handleDeleteExpense = async (exp: BusinessExpense) => {
    if (!window.confirm(`Delete expense "${exp.title}" (₹${exp.amount})?`)) return;
    try {
      const res = await fetch(`/api/expenses?id=${encodeURIComponent(exp.id)}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setExpenses((prev) => prev.filter((x) => x.id !== exp.id));
      } else {
        alert(data.error || "Failed to delete expense.");
      }
    } catch (err: any) {
      alert(err.message || "Error deleting expense.");
    }
  };

  return (
    <div className="space-y-6 mt-6">
      {/* Header & Date Filter Bar */}
      <Card variant="outlined" padding="md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif font-bold text-lg text-ink-dark flex items-center gap-2">
              <PieChart className="w-5 h-5 text-emerald-700" />
              <span>Sales Revenue, Expenses &amp; Profit / Loss</span>
            </h2>
            <p className="text-xs text-ink-muted">
              Complete financial overview combining storefront orders, paid bills/PIs, and business expenses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <Button
              variant="primary"
              size="sm"
              onClick={openAddExpense}
              leftIcon={<Plus className="w-4 h-4" />}
              className="!bg-rose-700 !text-white hover:!bg-rose-800"
            >
              Add Expense
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleExportFinanceCsv}
              leftIcon={<Download className="w-4 h-4" />}
            >
              Export P&amp;L CSV
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.print()}
              leftIcon={<Printer className="w-4 h-4" />}
            >
              Print P&amp;L Report
            </Button>
          </div>
        </div>

        {/* Date Filter */}
        <div className="flex flex-wrap items-center gap-2 pt-4 mt-4 border-t border-border-light text-xs print:hidden">
          <Calendar className="w-4 h-4 text-ink-muted" />
          <span className="font-semibold text-ink-muted">Period:</span>
          {[
            { id: "all", label: "All Time" },
            { id: "this-month", label: "This Month" },
            { id: "last-30", label: "Last 30 Days" },
            { id: "custom", label: "Custom Range" },
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => setDatePreset(p.id as any)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                datePreset === p.id ? "bg-forest text-white" : "bg-cream text-ink-muted hover:bg-border-mid"
              }`}
            >
              {p.label}
            </button>
          ))}
          {datePreset === "custom" && (
            <div className="flex items-center gap-2 ml-2">
              <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="w-36" />
              <span>to</span>
              <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="w-36" />
            </div>
          )}
        </div>
      </Card>

      {/* P&L KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="outlined" padding="md" className="bg-white border-emerald-200">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block">
            Total Sales Revenue
          </span>
          <div className="text-2xl font-serif font-bold text-ink-dark mt-1 flex items-center gap-1">
            <IndianRupee className="w-5 h-5 text-emerald-600" />
            {totalRevenue.toLocaleString("en-IN")}
          </div>
          <p className="text-[11px] text-ink-muted mt-1">
            Orders: ₹{ordersRevenue.toLocaleString("en-IN")} ({activeOrders.length}) &bull; Paid Bills: ₹{billsRevenue.toLocaleString("en-IN")} ({paidBills.length})
          </p>
        </Card>

        <Card variant="outlined" padding="md" className="bg-white border-rose-200">
          <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700 block">
            Total Expenses
          </span>
          <div className="text-2xl font-serif font-bold text-ink-dark mt-1 flex items-center gap-1">
            <IndianRupee className="w-5 h-5 text-rose-600" />
            {totalExpenses.toLocaleString("en-IN")}
          </div>
          <p className="text-[11px] text-ink-muted mt-1">
            {filteredExpenses.length} recorded expense(s)
          </p>
        </Card>

        <Card
          variant="outlined"
          padding="md"
          className={isProfit ? "bg-emerald-50/70 border-emerald-300" : "bg-rose-50/70 border-rose-300"}
        >
          <span
            className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 ${
              isProfit ? "text-emerald-800" : "text-rose-800"
            }`}
          >
            {isProfit ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
            {isProfit ? "Net Profit" : "Net Loss"}
          </span>
          <div
            className={`text-2xl font-serif font-bold mt-1 flex items-center gap-1 ${
              isProfit ? "text-emerald-900" : "text-rose-900"
            }`}
          >
            {isProfit ? "" : "-"}₹{Math.abs(netProfitLoss).toLocaleString("en-IN")}
          </div>
          <p className="text-[11px] font-semibold mt-1 text-ink-muted">
            Margin: {profitMarginPct}%
          </p>
        </Card>

        <Card variant="outlined" padding="md" className="bg-white border-amber-200">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 block">
            Pending Bills / PIs
          </span>
          <div className="text-2xl font-serif font-bold text-ink-dark mt-1 flex items-center gap-1">
            <IndianRupee className="w-5 h-5 text-amber-600" />
            {pendingReceivables.toLocaleString("en-IN")}
          </div>
          <p className="text-[11px] text-ink-muted mt-1">
            {pendingBills.length} Draft / Sent invoice(s) awaiting payment
          </p>
        </Card>
      </div>

      {/* Product-wise Sales, Category Expenses & Payment Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Product Sales Breakdown */}
        <Card variant="outlined" padding="lg" className="bg-white space-y-4">
          <h3 className="font-serif font-bold text-base text-ink-dark border-b border-border-light pb-2">
            Sales Revenue by Product
          </h3>
          {productBreakdown.length === 0 ? (
            <p className="text-xs text-ink-muted py-4">No product sales recorded in this period.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-cream border-b border-border-light">
                    <th className="text-left p-2.5 font-bold">Product</th>
                    <th className="text-center p-2.5 font-bold">Units</th>
                    <th className="text-right p-2.5 font-bold">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {productBreakdown.map((row) => (
                    <tr key={row.name} className="border-b border-border-light">
                      <td className="p-2.5 font-medium text-ink-dark">{row.name}</td>
                      <td className="p-2.5 text-center">{row.qty}</td>
                      <td className="p-2.5 text-right font-bold text-emerald-700">
                        ₹{row.revenue.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Expense Breakdown by Category */}
        <Card variant="outlined" padding="lg" className="bg-white space-y-4">
          <h3 className="font-serif font-bold text-base text-ink-dark border-b border-border-light pb-2">
            Expenses by Category
          </h3>
          {expenseByCategory.length === 0 ? (
            <p className="text-xs text-ink-muted py-4">No expenses recorded in this period.</p>
          ) : (
            <div className="space-y-2.5">
              {expenseByCategory.map(([cat, amt]) => {
                const pct = totalExpenses > 0 ? Math.round((amt / totalExpenses) * 100) : 0;
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-ink-dark">{cat}</span>
                      <span className="font-bold text-rose-700">
                        ₹{amt.toLocaleString("en-IN")} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-cream rounded-full overflow-hidden">
                      <div className="h-full bg-rose-500 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Revenue by Payment Method */}
        <Card variant="outlined" padding="lg" className="bg-white space-y-4">
          <h3 className="font-serif font-bold text-base text-ink-dark border-b border-border-light pb-2">
            Revenue by Payment Mode
          </h3>
          {revenueByPayment.length === 0 ? (
            <p className="text-xs text-ink-muted py-4">No revenue recorded in this period.</p>
          ) : (
            <div className="space-y-2.5">
              {revenueByPayment.map(([mode, amt]) => {
                const pct = totalRevenue > 0 ? Math.round((amt / totalRevenue) * 100) : 0;
                return (
                  <div key={mode} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-ink-dark">{mode}</span>
                      <span className="font-bold text-emerald-700">
                        ₹{amt.toLocaleString("en-IN")} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-cream rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Expenses Ledger */}
      <Card variant="outlined" padding="lg" className="bg-white space-y-4">
        <div className="flex items-center justify-between border-b border-border-light pb-3">
          <h3 className="font-serif font-bold text-base text-ink-dark">
            Expense Ledger ({filteredExpenses.length})
          </h3>
          <Button
            variant="primary"
            size="sm"
            onClick={openAddExpense}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            className="!bg-rose-700 !text-white hover:!bg-rose-800 print:hidden"
          >
            Add Expense
          </Button>
        </div>

        {filteredExpenses.length === 0 ? (
          <p className="text-xs text-ink-muted py-6 text-center">
            No expenses recorded yet. Click &ldquo;Add Expense&rdquo; to track raw materials, packaging, delivery, etc.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-cream border-b border-border-light">
                  <th className="text-left p-2.5 font-bold">Date</th>
                  <th className="text-left p-2.5 font-bold">Title / Vendor</th>
                  <th className="text-left p-2.5 font-bold">Category</th>
                  <th className="text-right p-2.5 font-bold">Amount</th>
                  <th className="text-right p-2.5 font-bold print:hidden">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="border-b border-border-light hover:bg-cream/40">
                    <td className="p-2.5 whitespace-nowrap">{exp.date}</td>
                    <td className="p-2.5">
                      <div className="font-semibold text-ink-dark">{exp.title}</div>
                      {(exp.vendor || exp.notes) && (
                        <div className="text-[11px] text-ink-muted">
                          {exp.vendor ? `Vendor: ${exp.vendor}` : ""}
                          {exp.vendor && exp.notes ? " • " : ""}
                          {exp.notes || ""}
                        </div>
                      )}
                    </td>
                    <td className="p-2.5">
                      <Badge variant="neutral" size="sm">{exp.category}</Badge>
                    </td>
                    <td className="p-2.5 text-right font-bold text-rose-700">
                      ₹{exp.amount.toLocaleString("en-IN")}
                    </td>
                    <td className="p-2.5 text-right space-x-1.5 print:hidden">
                      <button
                        onClick={() => openEditExpense(exp)}
                        className="p-1.5 text-amber-700 hover:bg-amber-50 rounded-lg"
                        title="Edit Expense"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteExpense(exp)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                        title="Delete Expense"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* ADD / EDIT EXPENSE MODAL */}
      {isExpenseModalOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-border-mid">
            <div className="flex items-center justify-between border-b border-border-light pb-3">
              <h3 className="font-serif font-bold text-lg text-ink-dark">
                {editingExpense ? "Edit Expense" : "Add Business Expense"}
              </h3>
              <button onClick={() => setIsExpenseModalOpen(false)} className="text-ink-muted hover:text-ink-dark">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveExpense} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Expense Title *</label>
                <Input
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  placeholder="e.g. Almonds & Pistachios Batch"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">Category *</label>
                  <select
                    value={expCategory}
                    onChange={(e) => setExpCategory(e.target.value as ExpenseCategory)}
                    className="w-full px-3 py-2 border border-border-mid rounded-xl bg-white"
                  >
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold block mb-1">Amount (₹) *</label>
                  <Input
                    type="number"
                    min={1}
                    value={expAmount}
                    onChange={(e) => setExpAmount(Number(e.target.value))}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">Date *</label>
                  <Input type="date" value={expDate} onChange={(e) => setExpDate(e.target.value)} required />
                </div>
                <div>
                  <label className="font-bold block mb-1">Payment Mode</label>
                  <select
                    value={expPayment}
                    onChange={(e) => setExpPayment(e.target.value as any)}
                    className="w-full px-3 py-2 border border-border-mid rounded-xl bg-white"
                  >
                    <option value="upi">UPI</option>
                    <option value="cash">Cash</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="card">Card</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Vendor / Supplier (Optional)</label>
                <Input
                  value={expVendor}
                  onChange={(e) => setExpVendor(e.target.value)}
                  placeholder="e.g. Khari Baoli Dry Fruits"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Notes (Optional)</label>
                <Input
                  value={expNotes}
                  onChange={(e) => setExpNotes(e.target.value)}
                  placeholder="Any extra details"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border-light">
                <Button type="button" variant="ghost" size="sm" onClick={() => setIsExpenseModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={expSubmitting}
                  className="!bg-rose-700 !text-white hover:!bg-rose-800"
                >
                  {expSubmitting ? "Saving..." : editingExpense ? "Update Expense" : "Save Expense"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
