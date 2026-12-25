"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import KookyFooter from "@/components/KookyFooter";
import { Search, CheckCircle2, Flame, Package, Truck } from "lucide-react";
import { formatPrice, ORDER_STATUS_LABELS } from "@/lib/format";

const STEPS = ["CONFIRMED", "PROCESSING", "BAKING", "PACKED", "OUT_FOR_DELIVERY", "DELIVERED"];

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialOrder = searchParams.get("order") || "";
  const isConfirmedBanner = searchParams.get("confirmed") === "1";

  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchOrder = async (num, guestEmail = "") => {
    if (!num) return;
    setLoading(true);
    setError("");
    try {
      const qs = guestEmail ? `?email=${encodeURIComponent(guestEmail)}` : "";
      const res = await fetch(`/api/orders/${encodeURIComponent(num)}${qs}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Order not found");
        setOrder(null);
      } else {
        setOrder(json.data.order);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialOrder) return;
    let active = true;
    fetch(`/api/orders/${encodeURIComponent(initialOrder)}`)
      .then(async (res) => {
        const json = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError(json?.error?.message || "Order not found");
          setOrder(null);
        } else {
          setError("");
          setOrder(json.data.order);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialOrder]);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchOrder(orderNumber.trim(), email.trim());
  };

  const activeStepIndex = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#141414]">
      <Navbar cartCount={0} onOpenCart={() => {}} />

      <div className="max-w-4xl mx-auto px-6 sm:px-10 py-12 space-y-8">
        {isConfirmedBanner && (
          <div className="rounded-3xl bg-[#141414] text-white p-6 sm:p-8 flex items-center gap-4">
            <CheckCircle2 className="w-8 h-8 text-[#FF5500] flex-shrink-0" />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#FF5500]">Order Confirmed</div>
              <h2 className="text-xl font-extrabold">Your cookies are queued for the hearth oven!</h2>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF5500]">
            LIVE HEARTH TRACKER
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight">Track your order.</h1>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 border border-[#141414]/5 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Order number (e.g. KK-261214-A1B2)"
            className="flex-1 px-4 py-3 rounded-full bg-[#F5F5F5] text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email (optional for full details)"
            className="sm:w-56 px-4 py-3 rounded-full bg-[#F5F5F5] text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-full bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{loading ? "Checking..." : "Track"}</span>
          </button>
        </form>

        {error && (
          <div className="p-4 rounded-2xl bg-[#FF5500]/10 text-[#FF5500] text-xs font-bold">{error}</div>
        )}

        {order && (
          <div className="bg-white rounded-3xl p-8 border border-[#141414]/5 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#141414]/10">
              <div>
                <div className="text-xs font-bold text-[#141414]/50">ORDER NUMBER</div>
                <div className="text-2xl font-extrabold">{order.orderNumber}</div>
              </div>
              <span className="px-4 py-1.5 rounded-full bg-[#FF5500]/10 text-[#FF5500] text-xs font-extrabold">
                {ORDER_STATUS_LABELS[order.status] || order.status}
              </span>
            </div>

            {/* Stepper */}
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
              {STEPS.map((st, idx) => {
                const active = activeStepIndex >= idx;
                return (
                  <div
                    key={st}
                    className={`p-3 rounded-2xl text-center space-y-1.5 border ${
                      active ? "bg-[#141414] text-white border-[#141414]" : "bg-[#F5F5F5] text-[#141414]/45 border-transparent"
                    }`}
                  >
                    <div className="flex justify-center">
                      {idx < 2 ? <CheckCircle2 className="w-4 h-4" /> : idx < 4 ? <Flame className="w-4 h-4" /> : idx === 4 ? <Truck className="w-4 h-4" /> : <Package className="w-4 h-4" />}
                    </div>
                    <div className="text-[10px] font-bold leading-tight">
                      {ORDER_STATUS_LABELS[st]}
                    </div>
                  </div>
                );
              })}
            </div>

            {order.items && (
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-extrabold">Items</h3>
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-xs py-2 border-b border-[#141414]/5">
                    <span className="font-semibold">
                      {item.quantity}x {item.productName}
                    </span>
                    <span className="font-bold">{formatPrice(item.totalCents)}</span>
                  </div>
                ))}
                {order.totalCents !== undefined && (
                  <div className="flex justify-between text-sm font-extrabold pt-2">
                    <span>Total Paid</span>
                    <span>{formatPrice(order.totalCents)}</span>
                  </div>
                )}
              </div>
            )}

            <div className="pt-2">
              <Link href="/products" className="text-xs font-bold text-[#FF5500] hover:underline">
                Order another batch →
              </Link>
            </div>
          </div>
        )}
      </div>

      <KookyFooter />
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F5F5]" />}>
      <TrackOrderContent />
    </Suspense>
  );
}
