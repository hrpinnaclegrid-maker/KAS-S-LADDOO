"use client";

import React, { useState, useMemo } from "react";
import {
  FileText,
  Plus,
  Pencil,
  Trash2,
  Eye,
  Printer,
  Search,
  X,
  CheckCircle,
  Receipt,
  Download,
  ArrowRightLeft,
  CreditCard,
  Link2,
} from "lucide-react";
import {
  CustomerBill,
  BillType,
  BillStatus,
  BillLineItem,
  LadduProduct,
} from "@/types";
import { BRAND_CONFIG } from "@/config/brand";
import { downloadCsv } from "@/lib/csv";
import { openRazorpayCheckout } from "@/lib/razorpay";
import { Card, Button, Input, Badge } from "@/components/ui";

interface BillsTabProps {
  bills: CustomerBill[];
  setBills: React.Dispatch<React.SetStateAction<CustomerBill[]>>;
  products: LadduProduct[];
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function BillsTab({ bills, setBills, products }: BillsTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | BillType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | BillStatus>("all");

  // Create/Edit Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBill, setEditingBill] = useState<CustomerBill | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // View/Print Modal
  const [viewingBill, setViewingBill] = useState<CustomerBill | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);
  const [payingBillId, setPayingBillId] = useState<string | null>(null);

  // Form State
  const [billType, setBillType] = useState<BillType>("PI");
  const [billNumber, setBillNumber] = useState("");
  const [status, setStatus] = useState<BillStatus>("Draft");
  const [issueDate, setIssueDate] = useState(todayISO());
  const [dueDate, setDueDate] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [gstin, setGstin] = useState("");
  const [discount, setDiscount] = useState(0);
  const [shippingFee, setShippingFee] = useState(0);
  const [taxPercent, setTaxPercent] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "cod" | "bank_transfer" | "cash">("upi");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<BillLineItem[]>([]);

  const generateNextNumber = (type: BillType) => {
    const prefix = type === "PI" ? "KAS-PI" : "KAS-BILL";
    const count = bills.filter((b) => b.billType === type).length + 1;
    return `${prefix}-${String(count).padStart(3, "0")}`;
  };

  const openCreateModal = (defaultType: BillType = "PI") => {
    setEditingBill(null);
    setBillType(defaultType);
    setBillNumber(generateNextNumber(defaultType));
    setStatus("Draft");
    setIssueDate(todayISO());
    setDueDate("");
    setCustomerName("");
    setPhone("");
    setEmail("");
    setAddress("");
    setCity("");
    setPincode("");
    setGstin("");
    setDiscount(0);
    setShippingFee(0);
    setTaxPercent(0);
    setPaymentMethod("upi");
    setNotes("Prepared Fresh Daily • 100% Vegetarian");
    const first = products[0];
    setItems(
      first
        ? [
            {
              productId: first.id,
              name: first.name,
              weight: first.weight,
              quantity: 1,
              unitPrice: first.price,
              total: first.price,
            },
          ]
        : [{ name: "", weight: "250 g", quantity: 1, unitPrice: 750, total: 750 }]
    );
    setIsFormOpen(true);
  };

  const openEditModal = (bill: CustomerBill) => {
    setEditingBill(bill);
    setBillType(bill.billType);
    setBillNumber(bill.billNumber);
    setStatus(bill.status);
    setIssueDate(bill.issueDate);
    setDueDate(bill.dueDate || "");
    setCustomerName(bill.customerName);
    setPhone(bill.phone);
    setEmail(bill.email || "");
    setAddress(bill.address);
    setCity(bill.city || "");
    setPincode(bill.pincode || "");
    setGstin(bill.gstin || "");
    setDiscount(bill.discount || 0);
    setShippingFee(bill.shippingFee || 0);
    setTaxPercent(bill.taxPercent || 0);
    setPaymentMethod(bill.paymentMethod || "upi");
    setNotes(bill.notes || "");
    setItems(bill.items.map((i) => ({ ...i })));
    setIsFormOpen(true);
  };

  const updateItem = (idx: number, patch: Partial<BillLineItem>) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const next = { ...item, ...patch };
        next.total = Number(next.quantity || 0) * Number(next.unitPrice || 0);
        return next;
      })
    );
  };

  const selectProductForRow = (idx: number, productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) {
      updateItem(idx, { productId: undefined });
      return;
    }
    updateItem(idx, {
      productId: prod.id,
      name: prod.name,
      weight: prod.weight,
      unitPrice: prod.price,
    });
  };

  const addItemRow = () => {
    const first = products[0];
    setItems((prev) => [
      ...prev,
      first
        ? {
            productId: first.id,
            name: first.name,
            weight: first.weight,
            quantity: 1,
            unitPrice: first.price,
            total: first.price,
          }
        : { name: "", weight: "250 g", quantity: 1, unitPrice: 750, total: 750 },
    ]);
  };

  const removeItemRow = (idx: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0), 0),
    [items]
  );
  const taxableAmount = Math.max(0, subtotal - Number(discount || 0));
  const taxAmount = Math.round((taxableAmount * Number(taxPercent || 0)) / 100);
  const totalAmount = Math.max(0, taxableAmount + taxAmount + Number(shippingFee || 0));

  const handleSaveBill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      alert("Customer Name, Phone, and Address are required.");
      return;
    }
    const validItems = items.filter((i) => i.name.trim() && i.quantity > 0);
    if (validItems.length === 0) {
      alert("Please add at least one valid item.");
      return;
    }

    setSubmitting(true);
    const payload = {
      billNumber: billNumber.trim() || generateNextNumber(billType),
      billType,
      status,
      issueDate,
      dueDate: dueDate || undefined,
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      address: address.trim(),
      city: city.trim() || undefined,
      pincode: pincode.trim() || undefined,
      gstin: gstin.trim() || undefined,
      items: validItems.map((i) => ({
        ...i,
        quantity: Number(i.quantity),
        unitPrice: Number(i.unitPrice),
        total: Number(i.quantity) * Number(i.unitPrice),
      })),
      subtotal,
      discount: Number(discount || 0),
      shippingFee: Number(shippingFee || 0),
      taxPercent: Number(taxPercent || 0),
      taxAmount,
      totalAmount,
      paymentMethod,
      notes: notes.trim() || undefined,
    };

    try {
      if (editingBill) {
        const res = await fetch("/api/bills", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingBill.id, updates: payload }),
        });
        const data = await res.json();
        if (data.success && data.bill) {
          setBills((prev) => prev.map((b) => (b.id === editingBill.id ? data.bill : b)));
          setIsFormOpen(false);
        } else {
          alert(data.error || "Failed to update bill.");
        }
      } else {
        const res = await fetch("/api/bills", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.success && data.bill) {
          setBills((prev) => [data.bill, ...prev]);
          setIsFormOpen(false);
        } else {
          alert(data.error || "Failed to save bill.");
        }
      }
    } catch (err: any) {
      alert(err.message || "Error saving bill.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBill = async (bill: CustomerBill) => {
    if (!window.confirm(`Delete ${bill.billType === "PI" ? "Proforma Invoice" : "Bill"} "${bill.billNumber}" for ${bill.customerName}?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/bills?id=${encodeURIComponent(bill.id)}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setBills((prev) => prev.filter((b) => b.id !== bill.id));
        if (viewingBill?.id === bill.id) setViewingBill(null);
      } else {
        alert(data.error || "Failed to delete bill.");
      }
    } catch (err: any) {
      alert(err.message || "Error deleting bill.");
    }
  };

  const handleQuickStatus = async (bill: CustomerBill, newStatus: BillStatus) => {
    try {
      const res = await fetch("/api/bills", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: bill.id, updates: { status: newStatus } }),
      });
      const data = await res.json();
      if (data.success && data.bill) {
        setBills((prev) => prev.map((b) => (b.id === bill.id ? data.bill : b)));
      }
    } catch (err: any) {
      alert(err.message || "Error updating status.");
    }
  };

  const handlePayBillRazorpay = async (bill: CustomerBill) => {
    setPayingBillId(bill.id);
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
              setBills((prev) => prev.map((b) => (b.id === bill.id ? data.bill : b)));
            } else {
              alert(data.error || "Payment verified, but failed to update bill.");
            }
          } finally {
            setPayingBillId(null);
          }
        },
        onError: (msg) => {
          alert(msg);
          setPayingBillId(null);
        },
        onDismiss: () => {
          setPayingBillId(null);
        },
      });
    } catch (err: any) {
      alert(err.message || "Unable to open Razorpay.");
      setPayingBillId(null);
    }
  };

  const handleCopyPayLink = (bill: CustomerBill) => {
    const url = `${window.location.origin}/pay/${bill.id}`;
    navigator.clipboard.writeText(url);
    setCopiedLinkId(bill.id);
    setTimeout(() => setCopiedLinkId(null), 2000);
  };

  const handleConvertPiToBill = async (pi: CustomerBill) => {
    if (!window.confirm(`Convert Proforma Invoice "${pi.billNumber}" into a Tax Invoice / Bill?`)) return;
    try {
      const res = await fetch("/api/bills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          billNumber: generateNextNumber("BILL"),
          billType: "BILL",
          status: "Sent",
          issueDate: todayISO(),
          dueDate: pi.dueDate,
          customerName: pi.customerName,
          phone: pi.phone,
          email: pi.email,
          address: pi.address,
          city: pi.city,
          pincode: pi.pincode,
          gstin: pi.gstin,
          items: pi.items,
          subtotal: pi.subtotal,
          discount: pi.discount,
          shippingFee: pi.shippingFee,
          taxPercent: pi.taxPercent,
          taxAmount: pi.taxAmount,
          totalAmount: pi.totalAmount,
          paymentMethod: pi.paymentMethod,
          notes: pi.notes ? `${pi.notes} (Converted from ${pi.billNumber})` : `Converted from ${pi.billNumber}`,
        }),
      });
      const data = await res.json();
      if (data.success && data.bill) {
        setBills((prev) => [data.bill, ...prev]);
      } else {
        alert(data.error || "Failed to convert PI to Bill.");
      }
    } catch (err: any) {
      alert(err.message || "Error converting PI to Bill.");
    }
  };

  const handleExportCsv = () => {
    downloadCsv(
      `kas-bills-${todayISO()}.csv`,
      ["Number", "Type", "Status", "Issue Date", "Customer", "Phone", "City", "Subtotal", "Discount", "Tax", "Shipping", "Total (INR)", "Payment"],
      filteredBills.map((b) => [
        b.billNumber,
        b.billType,
        b.status,
        b.issueDate,
        b.customerName,
        b.phone,
        b.city || "",
        b.subtotal,
        b.discount,
        b.taxAmount,
        b.shippingFee,
        b.totalAmount,
        b.paymentMethod || "",
      ])
    );
  };

  const filteredBills = useMemo(() => {
    return bills.filter((b) => {
      if (typeFilter !== "all" && b.billType !== typeFilter) return false;
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          b.billNumber.toLowerCase().includes(q) ||
          b.customerName.toLowerCase().includes(q) ||
          b.phone.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [bills, typeFilter, statusFilter, searchQuery]);

  const statusBadgeVariant = (st: BillStatus) => {
    if (st === "Paid") return "success";
    if (st === "Cancelled") return "error";
    if (st === "Sent") return "primary";
    return "neutral";
  };

  return (
    <div className="space-y-6 mt-6">
      {/* Header & Actions */}
      <Card variant="outlined" padding="md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif font-bold text-lg text-ink-dark flex items-center gap-2">
              <Receipt className="w-5 h-5 text-amber-600" />
              <span>PI &amp; Bill Generator</span>
            </h2>
            <p className="text-xs text-ink-muted">
              Create, save, view, print, edit, or delete Proforma Invoices (PI) and Bills.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleExportCsv}
              leftIcon={<Download className="w-4 h-4" />}
              disabled={filteredBills.length === 0}
            >
              Export CSV
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => openCreateModal("PI")}
              leftIcon={<Plus className="w-4 h-4" />}
              className="!bg-amber-600 !text-white hover:!bg-amber-700"
            >
              New Proforma Invoice (PI)
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => openCreateModal("BILL")}
              leftIcon={<Plus className="w-4 h-4" />}
              className="!bg-forest !text-white hover:!bg-forest-light"
            >
              New Bill / Invoice
            </Button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-4 mt-4 border-t border-border-light">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search by PI/Bill #, customer name, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {(["all", "PI", "BILL"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  typeFilter === t ? "bg-forest text-white" : "bg-cream text-ink-muted hover:bg-border-mid"
                }`}
              >
                {t === "all" ? "All Types" : t === "PI" ? "Proforma (PI)" : "Bills"}
              </button>
            ))}

            <span className="text-border-mid">|</span>

            {(["all", "Draft", "Sent", "Paid", "Cancelled"] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  statusFilter === st ? "bg-amber-600 text-white" : "bg-cream text-ink-muted hover:bg-border-mid"
                }`}
              >
                {st === "all" ? "All Status" : st}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Saved PIs & Bills List */}
      {filteredBills.length === 0 ? (
        <Card variant="outlined" padding="lg" className="text-center py-12 space-y-3">
          <FileText className="w-10 h-10 text-ink-subtle mx-auto" />
          <p className="font-serif font-bold text-base text-ink-dark">No saved PIs or Bills yet</p>
          <p className="text-xs text-ink-muted">
            Click &ldquo;New Proforma Invoice (PI)&rdquo; or &ldquo;New Bill / Invoice&rdquo; above to create and save one.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredBills.map((bill) => (
            <Card key={bill.id} variant="outlined" padding="md" className="bg-white hover:shadow-md transition-all">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif font-bold text-base text-ink-dark">{bill.billNumber}</span>
                    <Badge variant={bill.billType === "PI" ? "primary" : "neutral"} size="sm">
                      {bill.billType === "PI" ? "Proforma Invoice (PI)" : "Bill / Tax Invoice"}
                    </Badge>
                    <Badge variant={statusBadgeVariant(bill.status)} size="sm">
                      {bill.status}
                    </Badge>
                    <span className="text-xs text-ink-muted">Issued: {bill.issueDate}</span>
                  </div>
                  <div className="text-xs text-ink-light">
                    <strong>{bill.customerName}</strong> &bull; {bill.phone}
                    {bill.city ? ` • ${bill.city}` : ""}
                  </div>
                  <div className="text-[11px] text-ink-muted">
                    {bill.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 md:justify-end">
                  <div className="text-right mr-2">
                    <span className="text-[10px] uppercase text-ink-subtle font-bold block">Total</span>
                    <span className="font-serif font-bold text-xl text-gold-600">
                      ₹{bill.totalAmount.toLocaleString("en-IN")}
                    </span>
                  </div>

                  {bill.billType === "PI" && bill.status !== "Cancelled" && (
                    <button
                      onClick={() => handleConvertPiToBill(bill)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200"
                      title="Convert PI to Bill"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5" />
                      Convert to Bill
                    </button>
                  )}

                  {bill.status !== "Paid" && bill.status !== "Cancelled" && (
                    <>
                      <button
                        onClick={() => handlePayBillRazorpay(bill)}
                        disabled={payingBillId === bill.id}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1C3D2B] text-white hover:bg-[#27543B] disabled:opacity-50"
                        title="Pay via Razorpay"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        {payingBillId === bill.id ? "Opening..." : "Pay Razorpay"}
                      </button>

                      <button
                        onClick={() => handleCopyPayLink(bill)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200"
                        title="Copy Customer Payment Link"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        {copiedLinkId === bill.id ? "Copied Link!" : "Pay Link"}
                      </button>

                      <button
                        onClick={() => handleQuickStatus(bill, "Paid")}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                        title="Mark as Paid"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        Mark Paid
                      </button>
                    </>
                  )}

                  <button
                    onClick={() => setViewingBill(bill)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-cream text-ink-dark hover:bg-border-mid border border-border-light"
                    title="View / Print"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View / Print
                  </button>

                  <button
                    onClick={() => openEditModal(bill)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200"
                    title="Edit"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>

                  <button
                    onClick={() => handleDeleteBill(bill)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-border-mid overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border-light bg-white shrink-0">
              <div>
                <h3 className="font-serif font-bold text-xl text-ink-dark">
                  {editingBill ? `Edit ${editingBill.billNumber}` : "Create Proforma Invoice / Bill"}
                </h3>
                <p className="text-xs text-ink-muted">Fill in customer and item details below to save and print.</p>
              </div>
              <button onClick={() => setIsFormOpen(false)} className="text-ink-muted hover:text-ink-dark p-1.5 rounded-lg hover:bg-cream">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBill} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
              {/* Bill Header Fields */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="font-bold text-ink-dark block mb-1">Document Type</label>
                  <select
                    value={billType}
                    onChange={(e) => {
                      const next = e.target.value as BillType;
                      setBillType(next);
                      if (!editingBill) setBillNumber(generateNextNumber(next));
                    }}
                    className="w-full px-3 py-2 border border-border-mid rounded-xl bg-white"
                  >
                    <option value="PI">Proforma Invoice (PI)</option>
                    <option value="BILL">Bill / Tax Invoice</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-ink-dark block mb-1">PI / Bill Number *</label>
                  <Input value={billNumber} onChange={(e) => setBillNumber(e.target.value)} required />
                </div>
                <div>
                  <label className="font-bold text-ink-dark block mb-1">Issue Date *</label>
                  <Input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} required />
                </div>
                <div>
                  <label className="font-bold text-ink-dark block mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as BillStatus)}
                    className="w-full px-3 py-2 border border-border-mid rounded-xl bg-white"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Sent">Sent</option>
                    <option value="Paid">Paid</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {/* Customer Details */}
              <div className="bg-cream p-4 rounded-xl border border-border-light space-y-3">
                <div className="font-bold text-ink-dark uppercase tracking-wider text-[11px]">
                  Customer / Client Details
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Customer Name *</label>
                    <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Phone *</label>
                    <Input value={phone} onChange={(e) => setPhone(e.target.value)} required />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Email</label>
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="sm:col-span-2">
                    <label className="font-semibold block mb-1">Address *</label>
                    <Input value={address} onChange={(e) => setAddress(e.target.value)} required />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">City</label>
                    <Input value={city} onChange={(e) => setCity(e.target.value)} />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Pincode</label>
                    <Input value={pincode} onChange={(e) => setPincode(e.target.value)} />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Customer GSTIN (Optional)</label>
                    <Input value={gstin} onChange={(e) => setGstin(e.target.value)} placeholder="Optional" />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Due Date (Optional)</label>
                    <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Payment Method</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as any)}
                      className="w-full px-3 py-2 border border-border-mid rounded-xl bg-white"
                    >
                      <option value="upi">UPI</option>
                      <option value="cash">Cash</option>
                      <option value="bank_transfer">Bank Transfer</option>
                      <option value="cod">COD</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Line Items */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-ink-dark uppercase tracking-wider text-[11px]">
                    Items
                  </span>
                  <button
                    type="button"
                    onClick={addItemRow}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-forest text-white font-semibold hover:bg-forest-light"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Item
                  </button>
                </div>

                <div className="space-y-2.5">
                  {items.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end bg-cream/70 p-3 rounded-xl border border-border-light">
                      <div className="md:col-span-4">
                        <label className="text-[11px] font-semibold text-ink-muted block mb-1">Select Product</label>
                        <select
                          value={item.productId || ""}
                          onChange={(e) => selectProductForRow(idx, e.target.value)}
                          className="w-full h-10 px-3 border border-border-mid rounded-xl bg-white text-xs"
                        >
                          <option value="">-- Custom Item --</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} (₹{p.price})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="md:col-span-3">
                        <label className="text-[11px] font-semibold text-ink-muted block mb-1">Item Name *</label>
                        <Input
                          value={item.name}
                          onChange={(e) => updateItem(idx, { name: e.target.value })}
                          required
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-[11px] font-semibold text-ink-muted block mb-1">Qty</label>
                        <Input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) => updateItem(idx, { quantity: Number(e.target.value) })}
                          required
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-[11px] font-semibold text-ink-muted block mb-1">Rate (₹)</label>
                        <Input
                          type="number"
                          min={0}
                          value={item.unitPrice}
                          onChange={(e) => updateItem(idx, { unitPrice: Number(e.target.value) })}
                          required
                        />
                      </div>
                      <div className="md:col-span-1 flex items-center justify-between md:justify-end gap-2 h-10">
                        <span className="font-bold text-sm text-ink-dark whitespace-nowrap">
                          ₹{(Number(item.quantity || 0) * Number(item.unitPrice || 0)).toLocaleString("en-IN")}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItemRow(idx)}
                          disabled={items.length <= 1}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg disabled:opacity-30 shrink-0"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div>
                  <label className="font-bold text-ink-dark block mb-1">Notes / Terms</label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full p-2.5 border border-border-mid rounded-xl bg-white"
                  />
                </div>
                <div className="bg-cream p-4 rounded-xl border border-border-light space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span>Discount (₹):</span>
                    <Input
                      type="number"
                      min={0}
                      value={discount}
                      onChange={(e) => setDiscount(Number(e.target.value))}
                      className="w-24 text-right"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span>Tax / GST (%):</span>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={taxPercent}
                      onChange={(e) => setTaxPercent(Number(e.target.value))}
                      className="w-24 text-right"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span>Shipping (₹):</span>
                    <Input
                      type="number"
                      min={0}
                      value={shippingFee}
                      onChange={(e) => setShippingFee(Number(e.target.value))}
                      className="w-24 text-right"
                    />
                  </div>
                  <div className="flex justify-between pt-2 border-t border-border-mid text-base font-bold text-forest-700">
                    <span>Grand Total:</span>
                    <span>₹{totalAmount.toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border-light">
                <Button type="button" variant="ghost" size="sm" onClick={() => setIsFormOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={submitting}
                  className="!bg-forest !text-white hover:!bg-forest-light"
                >
                  {submitting ? "Saving..." : editingBill ? "Update & Save" : "Save PI / Bill"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW / PRINT MODAL */}
      {viewingBill && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm print:static print:bg-white print:p-0">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl border border-border-mid print:shadow-none print:border-0 print:max-h-none">
            <div className="flex items-center justify-between print:hidden border-b border-border-light pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Preview &amp; Print
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => window.print()}
                  leftIcon={<Printer className="w-4 h-4" />}
                  className="!bg-forest !text-white"
                >
                  Print / Save PDF
                </Button>
                <button onClick={() => setViewingBill(null)} className="text-ink-muted hover:text-ink-dark p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Invoice Header */}
            <div className="flex flex-col sm:flex-row justify-between gap-4 border-b-2 border-[#C28833] pb-4">
              <div>
                <h2 className="font-serif font-bold text-2xl text-[#1C3D2B]">{BRAND_CONFIG.name}</h2>
                <p className="text-xs text-ink-muted">{BRAND_CONFIG.address.full}</p>
                <p className="text-xs text-ink-muted">
                  FSSAI Reg: {BRAND_CONFIG.fssai.regNo} &bull; {BRAND_CONFIG.contact.whatsappDisplay} &bull; {BRAND_CONFIG.contact.email}
                </p>
              </div>
              <div className="sm:text-right">
                <div className="text-sm font-bold uppercase tracking-wider text-[#B45309]">
                  {viewingBill.billType === "PI" ? "PROFORMA INVOICE" : "TAX INVOICE / BILL"}
                </div>
                <div className="font-serif font-bold text-lg text-ink-dark">{viewingBill.billNumber}</div>
                <div className="text-xs text-ink-muted">Date: {viewingBill.issueDate}</div>
                {viewingBill.dueDate && <div className="text-xs text-ink-muted">Due: {viewingBill.dueDate}</div>}
                <div className="text-xs font-bold mt-1">Status: {viewingBill.status}</div>
              </div>
            </div>

            {/* Bill To */}
            <div className="bg-cream p-4 rounded-xl border border-border-light text-xs space-y-1">
              <div className="font-bold uppercase tracking-wider text-ink-subtle text-[10px]">Bill To</div>
              <div className="font-bold text-sm text-ink-dark">{viewingBill.customerName}</div>
              <div>{viewingBill.address}{viewingBill.city ? `, ${viewingBill.city}` : ""}{viewingBill.pincode ? ` - ${viewingBill.pincode}` : ""}</div>
              <div>Phone: {viewingBill.phone}{viewingBill.email ? ` • Email: ${viewingBill.email}` : ""}</div>
              {viewingBill.gstin && <div>GSTIN: {viewingBill.gstin}</div>}
            </div>

            {/* Line Items Table */}
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#1C3D2B] text-white">
                  <th className="text-left p-2.5">#</th>
                  <th className="text-left p-2.5">Description</th>
                  <th className="text-center p-2.5">Qty</th>
                  <th className="text-right p-2.5">Rate</th>
                  <th className="text-right p-2.5">Amount</th>
                </tr>
              </thead>
              <tbody>
                {viewingBill.items.map((item, idx) => (
                  <tr key={idx} className="border-b border-border-light">
                    <td className="p-2.5">{idx + 1}</td>
                    <td className="p-2.5 font-medium">
                      {item.name}
                      {item.weight && <span className="text-ink-muted block text-[10px]">{item.weight}</span>}
                    </td>
                    <td className="p-2.5 text-center">{item.quantity}</td>
                    <td className="p-2.5 text-right">₹{item.unitPrice.toLocaleString("en-IN")}</td>
                    <td className="p-2.5 text-right font-semibold">₹{item.total.toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="flex justify-end">
              <div className="w-64 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>₹{viewingBill.subtotal.toLocaleString("en-IN")}</span>
                </div>
                {viewingBill.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount:</span>
                    <span>-₹{viewingBill.discount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                {viewingBill.taxAmount > 0 && (
                  <div className="flex justify-between">
                    <span>Tax ({viewingBill.taxPercent}%):</span>
                    <span>₹{viewingBill.taxAmount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                {viewingBill.shippingFee > 0 && (
                  <div className="flex justify-between">
                    <span>Shipping:</span>
                    <span>₹{viewingBill.shippingFee.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t-2 border-ink-dark font-bold text-base text-ink-dark">
                  <span>Grand Total:</span>
                  <span>₹{viewingBill.totalAmount.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>

            {viewingBill.notes && (
              <div className="text-xs text-ink-muted border-t border-border-light pt-3">
                <strong>Notes:</strong> {viewingBill.notes}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
