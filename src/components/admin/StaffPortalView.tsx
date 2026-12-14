"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  Truck,
  Package,
  Check,
  CheckCircle,
  Clock,
  RefreshCw,
  Printer,
  LogOut,
  ExternalLink,
  ArrowLeft,
  Search,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  FileText,
  Layers,
  Copy,
  History,
  ArrowUpDown,
} from "lucide-react";
import { CustomerOrder, OrderStatus, SafeUser } from "@/types";
import { Button, Card } from "@/components/ui";
import { getISTParts, getOrderDispatchInfo } from "@/lib/bookingCutoff";

interface StaffPortalViewProps {
  currentUser: SafeUser;
  orders: CustomerOrder[];
  loading: boolean;
  updatingId: string | null;
  packedChecklist: Record<string, boolean>;
  setPackedChecklist: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  onRefresh: () => void;
  onLogout: () => void;
  onUpdateOrderStatus: (orderId: string, newStatus: OrderStatus) => void;
}

type StaffTab = "packing" | "batch" | "dispatched" | "delivered";

const FULFILLMENT_STEPS: OrderStatus[] = ["Received", "Preparing", "Packed", "Dispatched", "Delivered"];

const STAFF_STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "Received", label: "Received" },
  { value: "Preparing", label: "Preparing in Kitchen" },
  { value: "Packed", label: "Packed & Ready" },
  { value: "Dispatched", label: "Dispatched" },
  { value: "Delivered", label: "Delivered" },
];

const STATUS_BADGE_STYLES: Record<OrderStatus, string> = {
  Received: "bg-blue-100 text-blue-800",
  Preparing: "bg-amber-100 text-amber-800",
  Packed: "bg-purple-100 text-purple-800",
  Dispatched: "bg-indigo-100 text-indigo-800",
  Delivered: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-rose-100 text-rose-800",
};

function formatISTDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function isOrderBeforeCutoff(iso: string): boolean {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return true;
  const { hour } = getISTParts(date);
  return hour < 12;
}

export default function StaffPortalView({
  currentUser,
  orders,
  loading,
  updatingId,
  packedChecklist,
  setPackedChecklist,
  onRefresh,
  onLogout,
  onUpdateOrderStatus,
}: StaffPortalViewProps) {
  const [activeTab, setActiveTab] = useState<StaffTab>("packing");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "Received" | "Preparing" | "Packed">("all");
  const [sortOrder, setSortOrder] = useState<"fifo" | "newest">("fifo");
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [expandedHistoryIds, setExpandedHistoryIds] = useState<Record<string, boolean>>({});

  const handleCopyOrderId = (orderId: string) => {
    navigator.clipboard.writeText(orderId);
    setCopiedOrderId(orderId);
    setTimeout(() => setCopiedOrderId((prev) => (prev === orderId ? null : prev)), 1800);
  };

  const toggleHistory = (orderId: string) => {
    setExpandedHistoryIds((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const [dispatchInfo, setDispatchInfo] = useState<ReturnType<typeof getOrderDispatchInfo> | null>(null);

  useEffect(() => {
    setDispatchInfo(getOrderDispatchInfo());
  }, []);

  const packingOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.status === "Received" || o.status === "Preparing" || o.status === "Packed"
      ),
    [orders]
  );

  const dispatchedOrders = useMemo(
    () => orders.filter((o) => o.status === "Dispatched"),
    [orders]
  );

  const deliveredOrders = useMemo(
    () => orders.filter((o) => o.status === "Delivered"),
    [orders]
  );

  const receivedCount = useMemo(
    () => packingOrders.filter((o) => o.status === "Received").length,
    [packingOrders]
  );

  const preparingCount = useMemo(
    () => packingOrders.filter((o) => o.status === "Preparing").length,
    [packingOrders]
  );

  const packedStatusCount = useMemo(
    () => packingOrders.filter((o) => o.status === "Packed").length,
    [packingOrders]
  );

  const totalBoxesToPack = useMemo(
    () =>
      packingOrders.reduce(
        (sum, order) => sum + order.items.reduce((s, item) => s + item.quantity, 0),
        0
      ),
    [packingOrders]
  );

  const aggregated = useMemo(() => {
    const map: Record<string, { name: string; qty: number; orderIds: string[] }> = {};
    packingOrders.forEach((order) => {
      order.items.forEach((item) => {
        const key = item.productId || item.productName;
        if (!map[key]) {
          map[key] = { name: item.productName || item.productId, qty: 0, orderIds: [] };
        }
        map[key].qty += item.quantity;
        if (!map[key].orderIds.includes(order.id)) {
          map[key].orderIds.push(order.id);
        }
      });
    });
    return map;
  }, [packingOrders]);

  const matchesSearch = useCallback(
    (order: CustomerOrder) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        order.id.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.phone.toLowerCase().includes(q) ||
        order.city.toLowerCase().includes(q) ||
        order.pincode.toLowerCase().includes(q)
      );
    },
    [searchQuery]
  );

  const sortOrdersList = useCallback(
    (list: CustomerOrder[]) => {
      return [...list].sort((a, b) => {
        const ta = new Date(a.createdAt).getTime();
        const tb = new Date(b.createdAt).getTime();
        return sortOrder === "fifo" ? ta - tb : tb - ta;
      });
    },
    [sortOrder]
  );

  const filteredPackingOrders = useMemo(
    () =>
      sortOrdersList(
        packingOrders.filter((order) => {
          if (statusFilter !== "all" && order.status !== statusFilter) return false;
          return matchesSearch(order);
        })
      ),
    [packingOrders, statusFilter, matchesSearch, sortOrdersList]
  );

  const filteredDispatchedOrders = useMemo(
    () => sortOrdersList(dispatchedOrders.filter(matchesSearch)),
    [dispatchedOrders, matchesSearch, sortOrdersList]
  );

  const filteredDeliveredOrders = useMemo(
    () => sortOrdersList(deliveredOrders.filter(matchesSearch)),
    [deliveredOrders, matchesSearch, sortOrdersList]
  );

  const preCutoffPendingCount = useMemo(
    () => packingOrders.filter((o) => isOrderBeforeCutoff(o.createdAt)).length,
    [packingOrders]
  );

  const navGroups: {
    label: string;
    items: {
      id: StaffTab;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      badge?: number;
    }[];
  }[] = [
    {
      label: "Kitchen Operations",
      items: [
        { id: "packing", label: "Packing Queue", icon: ClipboardList, badge: packingOrders.length },
        {
          id: "batch",
          label: "Batch Checklist",
          icon: Layers,
          badge: Object.keys(aggregated).length,
        },
      ],
    },
    {
      label: "Dispatch & Delivery",
      items: [
        {
          id: "dispatched",
          label: "Dispatched",
          icon: Truck,
          badge: dispatchedOrders.length,
        },
        {
          id: "delivered",
          label: "Delivered",
          icon: CheckCircle,
          badge: deliveredOrders.length,
        },
      ],
    },
  ];

  const tabMeta: Record<StaffTab, { title: string; subtitle: string }> = {
    packing: {
      title: "Laddu Packing Station",
      subtitle: "Full customer, payment, address & box details for active kitchen orders",
    },
    batch: {
      title: "Batch Preparation Checklist",
      subtitle: "Aggregated laddu quantities across all active orders awaiting dispatch",
    },
    dispatched: {
      title: "Dispatched Orders",
      subtitle: "Orders handed over to courier — manage status & track delivery handoff",
    },
    delivered: {
      title: "Delivered Orders",
      subtitle: "Completed customer deliveries with full itemized pricing and payment records",
    },
  };

  const packedCount = Object.values(packedChecklist).filter(Boolean).length;
  const totalFormulations = Object.keys(aggregated).length;

  /** Shared card renderer for Packing Queue, Dispatched, and Delivered tabs. */
  const renderOrderCard = (order: CustomerOrder) => {
    const orderBoxCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
    const beforeCutoff = isOrderBeforeCutoff(order.createdAt);
    const isCodPending = (order.paymentMethod as string) === "cod" && order.paymentStatus !== "Paid";
    const currentStepIdx = FULFILLMENT_STEPS.indexOf(order.status);
    const isHistoryOpen = Boolean(expandedHistoryIds[order.id]);

    return (
      <Card
        key={order.id}
        variant="outlined"
        padding="lg"
        className="space-y-4 bg-white hover:shadow-md transition-shadow"
      >
        {/* Top Header Row */}
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border-light pb-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-mono font-bold text-ink-dark">{order.id}</span>
              <button
                type="button"
                onClick={() => handleCopyOrderId(order.id)}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-ink-muted hover:text-ink-dark bg-surface-warm border border-border-light px-1.5 py-0.5 rounded-md transition-colors"
                title="Copy Order ID"
              >
                <Copy className="w-2.5 h-2.5" />
                <span>{copiedOrderId === order.id ? "Copied" : "Copy"}</span>
              </button>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                  STATUS_BADGE_STYLES[order.status] || "bg-gray-100 text-gray-800"
                }`}
              >
                {order.status}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  beforeCutoff
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-amber-50 text-amber-800 border border-amber-200"
                }`}
              >
                {beforeCutoff ? "Before 12 PM Cut-Off" : "After 12 PM Batch"}
              </span>
            </div>
            <div className="text-[11px] text-ink-muted flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-gold-600" />
              <span>Placed: {formatISTDateTime(order.createdAt)}</span>
            </div>
          </div>

          <div className="text-right">
            <div className="text-base font-serif font-bold text-ink-dark">
              ₹{order.totalAmount.toLocaleString("en-IN")}
            </div>
            <div className="flex items-center justify-end gap-1.5 text-[10px] font-bold uppercase">
              <CreditCard className="w-3 h-3 text-ink-muted" />
              <span className="text-ink-muted">{order.paymentMethod}</span>
              <span
                className={`px-1.5 py-0.5 rounded ${
                  order.paymentStatus === "Paid"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-rose-100 text-rose-800"
                }`}
              >
                {isCodPending ? "Collect COD" : order.paymentStatus || "Pending"}
              </span>
            </div>
          </div>
        </div>

        {/* Compact Fulfillment Pipeline Stepper */}
        {currentStepIdx >= 0 && (
          <div className="grid grid-cols-5 gap-1.5 pt-0.5">
            {FULFILLMENT_STEPS.map((step, idx) => {
              const isCompleted = idx <= currentStepIdx;
              const isCurrent = idx === currentStepIdx;
              return (
                <div key={step} className="space-y-1">
                  <div
                    className={`h-1.5 rounded-full transition-colors ${
                      isCompleted
                        ? isCurrent
                          ? "bg-[#C28833]"
                          : "bg-emerald-600"
                        : "bg-border-light"
                    }`}
                  />
                  <div
                    className={`text-[9px] font-bold text-center truncate ${
                      isCurrent
                        ? "text-[#92400E]"
                        : isCompleted
                        ? "text-emerald-700"
                        : "text-ink-subtle"
                    }`}
                  >
                    {step}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Customer & Delivery Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-surface-warm/60 p-3.5 rounded-xl border border-border-light">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted block">
              Recipient
            </span>
            <div className="font-bold text-ink-dark">{order.customerName}</div>
            <div className="flex items-center gap-1.5 text-ink-muted">
              <Phone className="w-3 h-3 text-forest" />
              <a href={`tel:${order.phone}`} className="hover:text-forest font-semibold">
                {order.phone}
              </a>
            </div>
            {order.email && (
              <div className="flex items-center gap-1.5 text-ink-muted truncate">
                <Mail className="w-3 h-3 text-forest shrink-0" />
                <span className="truncate">{order.email}</span>
              </div>
            )}
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted block">
              Delivery Address
            </span>
            <div className="flex items-start gap-1.5 text-ink-dark">
              <MapPin className="w-3.5 h-3.5 text-gold-600 shrink-0 mt-0.5" />
              <span>
                {order.address}, {order.city} —{" "}
                <strong className="font-mono">{order.pincode}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Kitchen / Gift Notes */}
        {order.orderNotes && (
          <div className="text-xs text-amber-950 bg-amber-50 p-3 rounded-xl border border-amber-200 flex items-start gap-2">
            <FileText className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-[10px] uppercase tracking-wider text-amber-800">
                Customer / Gift Note
              </strong>
              <span>&ldquo;{order.orderNotes}&rdquo;</span>
            </div>
          </div>
        )}

        {/* Items with Qty & Price Breakdown */}
        <div className="bg-[#FAF6EE] rounded-xl p-3.5 border border-[#E8DEC8] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900">
              Items ({orderBoxCount} {orderBoxCount === 1 ? "box" : "boxes"})
            </span>
            <span className="text-[10px] text-ink-muted">
              Subtotal: ₹{order.subtotal.toLocaleString("en-IN")} &bull; Shipping:{" "}
              {order.shippingFee === 0 ? "FREE" : `₹${order.shippingFee}`}
            </span>
          </div>
          <div className="divide-y divide-[#EFE8D8]">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-1.5 text-xs">
                <div className="min-w-0 pr-2">
                  <div className="font-semibold text-ink-dark truncate">
                    {item.productName || item.productId}
                  </div>
                  <div className="text-[11px] text-ink-muted">
                    ₹{item.price.toLocaleString("en-IN")} / box &times; {item.quantity}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-bold text-ink-dark">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </span>
                  <span className="font-bold text-forest bg-emerald-100 px-2.5 py-0.5 rounded-full">
                    ×{item.quantity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Professional Status Selector & Quick Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border-light print:hidden">
          <div className="flex items-center gap-3">
            <a
              href={`https://wa.me/${order.phone.replace(/\D/g, "")}?text=${encodeURIComponent(
                `Namaste ${order.customerName}! 🙏 Update for your KAS Laddu Order #${order.id}: Status is now "${order.status}".`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 underline underline-offset-2"
            >
              Message on WhatsApp
            </a>
            {order.statusHistory && order.statusHistory.length > 0 && (
              <button
                type="button"
                onClick={() => toggleHistory(order.id)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-muted hover:text-ink-dark transition-colors"
              >
                <History className="w-3 h-3" />
                <span>{isHistoryOpen ? "Hide Log" : `Log (${order.statusHistory.length})`}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1.5 text-xs">
              <span className="text-[11px] font-bold text-ink-muted">Order Status:</span>
              <select
                value={order.status}
                disabled={updatingId === order.id}
                onChange={(e) => onUpdateOrderStatus(order.id, e.target.value as OrderStatus)}
                aria-label={`Update status for order ${order.id}`}
                className="bg-cream border border-border-mid rounded-xl px-3 py-1.5 text-xs font-bold text-forest-700 focus:outline-none focus:ring-2 focus:ring-gold-500/30 disabled:opacity-50"
              >
                {STAFF_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            {order.status !== "Dispatched" && order.status !== "Delivered" && (
              <button
                onClick={() => onUpdateOrderStatus(order.id, "Dispatched")}
                disabled={updatingId === order.id}
                className="text-xs font-bold px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 transition-colors flex items-center gap-1 shadow-xs"
              >
                <Check className="w-3.5 h-3.5" />
                Mark Dispatched
              </button>
            )}
            {order.status === "Dispatched" && (
              <button
                onClick={() => onUpdateOrderStatus(order.id, "Delivered")}
                disabled={updatingId === order.id}
                className="text-xs font-bold px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 transition-colors flex items-center gap-1 shadow-xs"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                Mark Delivered
              </button>
            )}
          </div>
        </div>

        {/* Expandable Status Audit Log */}
        {isHistoryOpen && order.statusHistory && order.statusHistory.length > 0 && (
          <div className="bg-surface-warm/70 border border-border-light rounded-xl p-3 space-y-1.5 text-[11px]">
            <div className="font-bold text-[10px] uppercase tracking-wider text-ink-muted">
              Fulfillment Audit Trail
            </div>
            {order.statusHistory.map((entry, idx) => (
              <div key={idx} className="flex items-center justify-between gap-2 text-ink-muted">
                <span>
                  <strong className="text-ink-dark">{entry.status}</strong>
                  {entry.note ? ` — ${entry.note}` : ""}
                </span>
                <span className="font-mono text-[10px] shrink-0">
                  {formatISTDateTime(entry.timestamp)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-[#F4F5F1] flex flex-col lg:flex-row print:block print:min-h-0 print:bg-white">
      {/* LEFT SIDEBAR (Desktop - matches Admin Executive Shell) */}
      <aside className="hidden lg:flex lg:w-64 xl:w-72 bg-[#10261B] text-[#FAF5EB] flex-col justify-between shrink-0 sticky top-0 h-screen border-r border-[#1F4230] print:hidden no-print">
        <div className="p-5 space-y-6 overflow-y-auto">
          {/* Brand */}
          <div className="flex items-center gap-3 pb-4 border-b border-[#1F4230]">
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-[#FAF5EB] border border-gold-400/50 shrink-0">
              <img src="/kas-logo.jpg" alt="KAS" className="w-full h-full object-cover scale-125" />
            </div>
            <div className="min-w-0">
              <div className="font-serif font-bold text-base text-white truncate">Dr. KAS Kitchen</div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Packing Station Live</span>
              </div>
            </div>
          </div>

          {/* Grouped Navigation */}
          <nav className="space-y-5" aria-label="Staff Navigation">
            {navGroups.map((group) => (
              <div key={group.label} className="space-y-1.5">
                <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-[#8AA896]">
                  {group.label}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        isActive
                          ? "bg-[#C28833] text-white shadow-md"
                          : "text-[#D7E4DC] hover:bg-[#193828] hover:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {typeof item.badge === "number" && (
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isActive ? "bg-white/20 text-white" : "bg-[#193828] text-gold-300"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Sidebar Footer: Staff User & Storefront */}
        <div className="p-4 border-t border-[#1F4230] space-y-3 bg-[#0C1D14]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#C28833]/20 border border-[#C28833]/50 flex items-center justify-center text-gold-300 font-bold text-xs shrink-0">
              {currentUser.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">{currentUser.name}</div>
              <div className="text-[10px] text-[#8AA896] truncate">
                @{currentUser.username} &bull; Kitchen Staff
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#193828] hover:bg-[#234C37] text-[#E5EFE8] text-[11px] font-semibold transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Storefront</span>
            </Link>
            <button
              onClick={onLogout}
              className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 text-rose-200 border border-rose-800/50 text-[11px] font-semibold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0 print:block">
        {/* Top Executive Bar */}
        <header className="bg-white border-b border-border-light px-4 sm:px-6 lg:px-8 py-4 sticky top-0 z-30 print:hidden no-print">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-serif font-bold text-ink-dark">
                {tabMeta[activeTab].title}
              </h1>
              <p className="text-xs text-ink-muted">{tabMeta[activeTab].subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 bg-forest text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow hover:bg-forest-light transition-all"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Packing Sheet
              </button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onRefresh}
                disabled={loading}
                leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />}
              >
                Refresh
              </Button>
              <Link href="/" className="lg:hidden">
                <Button variant="secondary" size="sm">
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Storefront
                </Button>
              </Link>
              <button
                onClick={onLogout}
                className="lg:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-2 rounded-xl transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          {/* Mobile/Tablet Pill Nav */}
          <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto pt-3 mt-3 border-t border-border-light">
            {navGroups
              .flatMap((g) => g.items)
              .map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                      isActive ? "bg-forest text-white" : "bg-cream text-ink-muted"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                    {typeof item.badge === "number" && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                          isActive ? "bg-white/20 text-white" : "bg-border-light text-ink-dark"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
          </div>
        </header>

        {/* Main Content Canvas (Screen) */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6 print:hidden no-print">
          {/* Executive KPI Strip — Separate Cards for Packing, Boxes, Dispatched, Delivered & Cut-Off */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 print:hidden">
            <Card
              variant="outlined"
              padding="md"
              className="bg-white border-amber-200/80 shadow-xs space-y-1.5 cursor-pointer hover:border-amber-400 transition-colors"
              onClick={() => setActiveTab("packing")}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                  Packing Queue
                </span>
                <span className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                  <ClipboardList className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-serif font-bold text-amber-700">{packingOrders.length}</div>
              <span className="text-[11px] text-ink-muted font-semibold block">
                {receivedCount} Recv &bull; {preparingCount} Prep &bull; {packedStatusCount} Packed
              </span>
            </Card>

            <Card
              variant="outlined"
              padding="md"
              className="bg-white border-emerald-200/80 shadow-xs space-y-1.5 cursor-pointer hover:border-emerald-400 transition-colors"
              onClick={() => setActiveTab("batch")}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                  Boxes to Prepare
                </span>
                <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <Package className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-serif font-bold text-ink-dark">{totalBoxesToPack}</div>
              <span className="text-[11px] text-emerald-700 font-semibold block">
                Across {totalFormulations} {totalFormulations === 1 ? "variety" : "varieties"}
              </span>
            </Card>

            {/* Separate Dispatched Card */}
            <Card
              variant="outlined"
              padding="md"
              className="bg-white border-indigo-200/80 shadow-xs space-y-1.5 cursor-pointer hover:border-indigo-400 transition-colors"
              onClick={() => setActiveTab("dispatched")}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                  Dispatched
                </span>
                <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <Truck className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-serif font-bold text-indigo-700">
                {dispatchedOrders.length}
              </div>
              <span className="text-[11px] text-indigo-700 font-semibold block">
                In transit / courier handoff
              </span>
            </Card>

            {/* Separate Delivered Card */}
            <Card
              variant="outlined"
              padding="md"
              className="bg-white border-emerald-300/80 shadow-xs space-y-1.5 cursor-pointer hover:border-emerald-500 transition-colors"
              onClick={() => setActiveTab("delivered")}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                  Delivered
                </span>
                <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <CheckCircle className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-serif font-bold text-emerald-800">
                {deliveredOrders.length}
              </div>
              <span className="text-[11px] text-emerald-700 font-semibold block">
                Completed deliveries
              </span>
            </Card>

            <Card
              variant="outlined"
              padding="md"
              className={`shadow-xs space-y-1.5 col-span-2 md:col-span-1 ${
                dispatchInfo?.isBeforeCutoff !== false
                  ? "bg-emerald-50/40 border-emerald-200"
                  : "bg-amber-50/40 border-amber-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                  Cut-Off (12:00 PM)
                </span>
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                    dispatchInfo?.isBeforeCutoff !== false
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  <Clock className="w-4 h-4" />
                </span>
              </div>
              <div
                className={`text-base font-serif font-bold ${
                  dispatchInfo?.isBeforeCutoff !== false ? "text-emerald-800" : "text-amber-800"
                }`}
              >
                {dispatchInfo ? (dispatchInfo.isBeforeCutoff ? "Pre-Cut-Off" : "Next-Batch") : "—"}
              </div>
              <span className="text-[11px] text-ink-muted font-semibold block">
                24-hr fresh dispatch
              </span>
            </Card>
          </div>

          {/* Pre-Cut-Off Priority Alert */}
          {activeTab === "packing" && preCutoffPendingCount > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-xs text-amber-950 flex items-center justify-between gap-3 print:hidden">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  <strong>Same-Day Cut-Off Priority:</strong> {preCutoffPendingCount} active{" "}
                  {preCutoffPendingCount === 1 ? "order was" : "orders were"} placed before the{" "}
                  <strong>12:00 PM IST</strong> cut-off and should be prioritized for 24-hour dispatch.
                </span>
              </div>
            </div>
          )}

          {/* Search, Sort & Filter Bar */}
          {activeTab !== "batch" && (
            <Card variant="outlined" padding="md" className="bg-white print:hidden">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-1 items-center gap-2 max-w-xl">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search Order ID, customer name, phone, city, or pincode..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-xs bg-surface-warm border border-border-mid rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/30 text-ink-dark"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setSortOrder((prev) => (prev === "fifo" ? "newest" : "fifo"))}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-surface-warm border border-border-mid text-ink-dark hover:bg-cream-warm transition-colors shrink-0"
                    title="Toggle kitchen order priority"
                  >
                    <ArrowUpDown className="w-3.5 h-3.5 text-gold-600" />
                    <span>{sortOrder === "fifo" ? "Oldest First (FIFO)" : "Newest First"}</span>
                  </button>
                </div>

                {activeTab === "packing" && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(["all", "Received", "Preparing", "Packed"] as const).map((st) => (
                      <button
                        key={st}
                        onClick={() => setStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                          statusFilter === st
                            ? "bg-forest text-white shadow-xs"
                            : "bg-cream text-ink-muted hover:bg-cream-warm"
                        }`}
                      >
                        {st === "all"
                          ? `All Active (${packingOrders.length})`
                          : st === "Received"
                          ? `Received (${receivedCount})`
                          : st === "Preparing"
                          ? `Preparing (${preparingCount})`
                          : `Packed (${packedStatusCount})`}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* TAB 1: PACKING QUEUE */}
          {activeTab === "packing" && (
            <div className="space-y-6">
              {filteredPackingOrders.length === 0 ? (
                <Card variant="outlined" padding="lg" className="text-center space-y-3 py-14 bg-white">
                  <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
                  <p className="font-serif font-bold text-xl text-ink-dark">
                    {packingOrders.length === 0 ? "All Laddus Packed!" : "No Matching Orders"}
                  </p>
                  <p className="text-sm text-ink-muted">
                    {packingOrders.length === 0
                      ? "No pending customer orders requiring packaging at the moment."
                      : "Try clearing your search or status filter."}
                  </p>
                </Card>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                  {filteredPackingOrders.map(renderOrderCard)}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: BATCH CHECKLIST */}
          {activeTab === "batch" && (
            <Card variant="outlined" padding="lg" className="space-y-4 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-light pb-3">
                <div>
                  <h3 className="font-serif font-bold text-base text-ink-dark flex items-center gap-2">
                    <FileText className="w-4 h-4 text-amber-600" />
                    Total Laddus to Prepare (All Active Orders)
                  </h3>
                  <p className="text-xs text-ink-muted">
                    {packedCount} of {totalFormulations} formulations checked off &bull;{" "}
                    {totalBoxesToPack} total boxes across {packingOrders.length} active order(s)
                  </p>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-3 py-1 rounded-full">
                  Kitchen Packing Summary
                </span>
              </div>

              {totalFormulations > 0 && (
                <div className="w-full bg-border-light rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-emerald-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.round((packedCount / totalFormulations) * 100)}%` }}
                  />
                </div>
              )}

              {totalFormulations === 0 ? (
                <div className="text-center py-10 space-y-2">
                  <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
                  <p className="font-serif font-bold text-lg text-ink-dark">No Active Batch Items</p>
                  <p className="text-xs text-ink-muted">All pending orders have been dispatched.</p>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="bg-[#FAF6EE] border-b border-border-light">
                          <th className="text-left p-3 font-bold text-ink-dark">Laddu Formulation</th>
                          <th className="text-center p-3 font-bold text-ink-dark">Total Boxes</th>
                          <th className="text-left p-3 font-bold text-ink-dark">Order IDs</th>
                          <th className="text-center p-3 font-bold text-ink-dark">Packed ✓</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-light">
                        {Object.entries(aggregated).map(([key, val]) => (
                          <tr
                            key={key}
                            className={`hover:bg-surface-warm transition-colors ${
                              packedChecklist[key] ? "opacity-50 line-through" : ""
                            }`}
                          >
                            <td className="p-3 font-semibold text-ink-dark">{val.name}</td>
                            <td className="p-3 text-center">
                              <span className="bg-forest text-white font-bold text-[11px] px-3 py-1 rounded-full">
                                ×{val.qty}
                              </span>
                            </td>
                            <td className="p-3 text-ink-muted font-mono">{val.orderIds.join(", ")}</td>
                            <td className="p-3 text-center">
                              <button
                                onClick={() =>
                                  setPackedChecklist((prev) => ({ ...prev, [key]: !prev[key] }))
                                }
                                className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center mx-auto transition-all ${
                                  packedChecklist[key]
                                    ? "bg-emerald-600 border-emerald-600 text-white"
                                    : "border-border-mid hover:border-emerald-400"
                                }`}
                                aria-label={`Mark ${val.name} as packed`}
                              >
                                <Check className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {Object.values(packedChecklist).some(Boolean) && (
                    <div className="text-right pt-2 border-t border-border-light">
                      <button
                        onClick={() => setPackedChecklist({})}
                        className="text-xs text-ink-muted hover:text-rose-600 font-semibold transition-colors"
                      >
                        Reset Checklist
                      </button>
                    </div>
                  )}
                </>
              )}
            </Card>
          )}

          {/* TAB 3: DISPATCHED CARDS */}
          {activeTab === "dispatched" && (
            <div className="space-y-6">
              {filteredDispatchedOrders.length === 0 ? (
                <Card variant="outlined" padding="lg" className="text-center space-y-3 py-14 bg-white">
                  <Truck className="w-12 h-12 text-indigo-400 mx-auto" />
                  <p className="font-serif font-bold text-xl text-ink-dark">
                    No Dispatched Orders
                  </p>
                  <p className="text-sm text-ink-muted">
                    Orders marked as Dispatched will appear here as individual cards.
                  </p>
                </Card>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                  {filteredDispatchedOrders.map(renderOrderCard)}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: DELIVERED CARDS */}
          {activeTab === "delivered" && (
            <div className="space-y-6">
              {filteredDeliveredOrders.length === 0 ? (
                <Card variant="outlined" padding="lg" className="text-center space-y-3 py-14 bg-white">
                  <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto" />
                  <p className="font-serif font-bold text-xl text-ink-dark">
                    No Delivered Orders Yet
                  </p>
                  <p className="text-sm text-ink-muted">
                    Completed customer deliveries will appear here as individual cards.
                  </p>
                </Card>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                  {filteredDeliveredOrders.map(renderOrderCard)}
                </div>
              )}
            </div>
          )}
        </main>

        {/* Dedicated Print-Only Kitchen Packing & Dispatch Sheet */}
        <section className="hidden print:block p-6 bg-white text-black space-y-6">
          <div className="flex items-start justify-between border-b-2 border-black pb-3">
            <div>
              <h1 className="font-serif font-bold text-xl">
                KAS Nourish &amp; Nurture Foods — Kitchen Packing &amp; Dispatch Sheet
              </h1>
              <p className="text-xs text-gray-700">
                Prepared by: {currentUser.name} (@{currentUser.username}) &bull; Daily Cut-Off: 12:00 PM IST
              </p>
            </div>
            <div className="text-right text-xs">
              <div className="font-bold">Printed: {formatISTDateTime(new Date().toISOString())}</div>
              <div>
                Packing: {packingOrders.length} &bull; Boxes: {totalBoxesToPack} &bull; Dispatched:{" "}
                {dispatchedOrders.length} &bull; Delivered: {deliveredOrders.length}
              </div>
            </div>
          </div>

          {/* Batch Summary */}
          <div className="space-y-2">
            <h2 className="font-bold text-sm uppercase tracking-wider border-b border-gray-300 pb-1">
              1. Batch Preparation Summary ({totalBoxesToPack} Total Boxes)
            </h2>
            {totalFormulations === 0 ? (
              <p className="text-xs text-gray-600">No active orders awaiting preparation or packing.</p>
            ) : (
              <table className="w-full text-xs border-collapse border border-gray-400">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-gray-400 p-2 text-left">Laddu Formulation</th>
                    <th className="border border-gray-400 p-2 text-center">Total Boxes</th>
                    <th className="border border-gray-400 p-2 text-left">Order IDs</th>
                    <th className="border border-gray-400 p-2 text-center">Packed</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(aggregated).map(([key, val]) => (
                    <tr key={key}>
                      <td className="border border-gray-400 p-2 font-semibold">{val.name}</td>
                      <td className="border border-gray-400 p-2 text-center font-bold">×{val.qty}</td>
                      <td className="border border-gray-400 p-2 font-mono">{val.orderIds.join(", ")}</td>
                      <td className="border border-gray-400 p-2 text-center">[ &nbsp; ]</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Active Packing Orders */}
          {packingOrders.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-bold text-sm uppercase tracking-wider border-b border-gray-300 pb-1">
                2. Active Packing Orders ({packingOrders.length})
              </h2>
              <div className="space-y-3">
                {packingOrders.map((order) => (
                  <div
                    key={order.id}
                    className="border border-gray-400 rounded-lg p-3 text-xs space-y-2 break-inside-avoid"
                  >
                    <div className="flex justify-between font-bold border-b border-gray-200 pb-1">
                      <span>
                        {order.id} &bull; [{order.status}]
                      </span>
                      <span>
                        ₹{order.totalAmount.toLocaleString("en-IN")} ({order.paymentMethod.toUpperCase()} —{" "}
                        {order.paymentStatus || "Pending"})
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <strong>Recipient:</strong> {order.customerName} ({order.phone})
                      </div>
                      <div>
                        <strong>Address:</strong> {order.address}, {order.city} — {order.pincode}
                      </div>
                    </div>
                    {order.orderNotes && (
                      <div className="italic bg-gray-50 p-1.5 border border-gray-200">
                        Note: &ldquo;{order.orderNotes}&rdquo;
                      </div>
                    )}
                    <div className="space-y-0.5">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>
                            [ &nbsp; ] {item.productName || item.productId} (₹{item.price} × {item.quantity})
                          </span>
                          <span className="font-bold">₹{(item.price * item.quantity).toLocaleString("en-IN")}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dispatched Orders */}
          {dispatchedOrders.length > 0 && (
            <div className="space-y-2">
              <h2 className="font-bold text-sm uppercase tracking-wider border-b border-gray-300 pb-1">
                3. Dispatched Orders ({dispatchedOrders.length})
              </h2>
              <table className="w-full text-xs border-collapse border border-gray-400">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-gray-400 p-2 text-left">Order ID</th>
                    <th className="border border-gray-400 p-2 text-left">Customer &amp; City</th>
                    <th className="border border-gray-400 p-2 text-left">Items</th>
                    <th className="border border-gray-400 p-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {dispatchedOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="border border-gray-400 p-2 font-mono font-bold">{order.id}</td>
                      <td className="border border-gray-400 p-2">
                        {order.customerName} ({order.phone}) — {order.city} {order.pincode}
                      </td>
                      <td className="border border-gray-400 p-2">
                        {order.items.map((i) => `${i.productName || i.productId} ×${i.quantity}`).join(", ")}
                      </td>
                      <td className="border border-gray-400 p-2 text-right font-bold">
                        ₹{order.totalAmount.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
