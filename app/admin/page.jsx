"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPrice, ORDER_STATUS_LABELS } from "@/lib/format";
import { Package, AlertTriangle, Plus, Tag, Settings, ArrowLeft } from "lucide-react";

const STATUS_OPTIONS = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "BAKING",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState("overview");
  const [overview, setOverview] = useState(null);
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [batches, setBatches] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  const [batchForm, setBatchForm] = useState({ productId: "", quantity: 24, notes: "Morning hearth bake" });
  const [couponForm, setCouponForm] = useState({
    code: "",
    description: "",
    discountType: "PERCENTAGE",
    discountValue: 15,
    minOrderCents: 49900,
  });

  const loadAdmin = useCallback(async () => {
    setLoading(true);
    try {
      const ovRes = await fetch("/api/admin/overview", { cache: "no-store" });
      if (ovRes.status === 401 || ovRes.status === 403) {
        router.push("/login");
        return;
      }
      const ovJson = await ovRes.json();
      setOverview(ovJson.data);

      const [ordRes, invRes, cupRes] = await Promise.all([
        fetch("/api/admin/orders", { cache: "no-store" }),
        fetch("/api/admin/inventory", { cache: "no-store" }),
        fetch("/api/admin/coupons", { cache: "no-store" }),
      ]);
      if (ordRes.ok) setOrders((await ordRes.json()).data?.orders || []);
      if (invRes.ok) {
        const ij = (await invRes.json()).data;
        setInventory(ij?.inventory || []);
        setBatches(ij?.batches || []);
        if (ij?.inventory?.[0]?.product?.id) {
          setBatchForm((f) => (f.productId ? f : { ...f, productId: ij.inventory[0].product.id }));
        }
      }
      if (cupRes.ok) setCoupons((await cupRes.json()).data?.coupons || []);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const ovRes = await fetch("/api/admin/overview", { cache: "no-store" });
        if (!active) return;
        if (ovRes.status === 401 || ovRes.status === 403) {
          router.push("/login");
          return;
        }
        const ovJson = await ovRes.json();
        if (!active) return;
        setOverview(ovJson.data);

        const [ordRes, invRes, cupRes] = await Promise.all([
          fetch("/api/admin/orders", { cache: "no-store" }),
          fetch("/api/admin/inventory", { cache: "no-store" }),
          fetch("/api/admin/coupons", { cache: "no-store" }),
        ]);
        if (!active) return;
        if (ordRes.ok) {
          const ordJson = await ordRes.json();
          if (active) setOrders(ordJson.data?.orders || []);
        }
        if (invRes.ok) {
          const ij = (await invRes.json()).data;
          if (!active) return;
          setInventory(ij?.inventory || []);
          setBatches(ij?.batches || []);
          if (ij?.inventory?.[0]?.product?.id) {
            setBatchForm((f) => (f.productId ? f : { ...f, productId: ij.inventory[0].product.id }));
          }
        }
        if (cupRes.ok) {
          const cupJson = await cupRes.json();
          if (active) setCoupons(cupJson.data?.coupons || []);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  const updateOrderStatus = async (orderId, status) => {
    await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    loadAdmin();
  };

  const createBatch = async (e) => {
    e.preventDefault();
    await fetch("/api/admin/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: batchForm.productId,
        quantity: Number(batchForm.quantity),
        notes: batchForm.notes,
      }),
    });
    loadAdmin();
  };

  const createCoupon = async (e) => {
    e.preventDefault();
    await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...couponForm,
        discountValue: Number(couponForm.discountValue),
        minOrderCents: Number(couponForm.minOrderCents),
      }),
    });
    setCouponForm({ code: "", description: "", discountType: "PERCENTAGE", discountValue: 15, minOrderCents: 49900 });
    loadAdmin();
  };

  if (loading || !overview) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] p-10">
        <div className="max-w-7xl mx-auto h-80 rounded-3xl bg-white animate-pulse" />
      </div>
    );
  }

  const m = overview.metrics;

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#141414]">
      {/* Top Bar */}
      <header className="bg-[#141414] text-white px-6 sm:px-10 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-xs font-bold text-white/60 hover:text-white inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Storefront</span>
            </Link>
            <span className="font-brand font-extrabold text-lg tracking-tight">
              KOOKY KIND ADMIN
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {["overview", "orders", "inventory", "coupons"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`px-4 py-2 rounded-full text-xs font-bold capitalize cursor-pointer ${
                  tab === t ? "bg-[#FF5500] text-white" : "bg-white/10 text-white/75 hover:text-white"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 sm:px-10 py-10 space-y-8">
        {tab === "overview" && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="rounded-3xl bg-[#141414] text-white p-6 space-y-1">
                <div className="text-[11px] font-bold uppercase text-white/55">Revenue</div>
                <div className="text-3xl font-extrabold">{formatPrice(m.totalRevenueCents)}</div>
              </div>
              <div className="rounded-3xl bg-white p-6 border border-[#141414]/5 space-y-1">
                <div className="text-[11px] font-bold uppercase text-[#141414]/55">Total Orders</div>
                <div className="text-3xl font-extrabold">{m.totalOrders}</div>
                <div className="text-xs text-[#FF5500] font-bold">{m.pendingOrders} active</div>
              </div>
              <div className="rounded-3xl bg-white p-6 border border-[#141414]/5 space-y-1">
                <div className="text-[11px] font-bold uppercase text-[#141414]/55">Avg Order Value</div>
                <div className="text-3xl font-extrabold">{formatPrice(m.averageOrderValueCents)}</div>
              </div>
              <div className="rounded-3xl bg-white p-6 border border-[#141414]/5 space-y-1">
                <div className="text-[11px] font-bold uppercase text-[#141414]/55">Customers</div>
                <div className="text-3xl font-extrabold">{m.totalCustomers}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white rounded-3xl p-7 border border-[#141414]/5 space-y-4">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#FF5500]" />
                  <h2 className="text-lg font-extrabold">Recent Orders</h2>
                </div>
                <div className="space-y-3">
                  {overview.recentOrders.map((o) => (
                    <div key={o.id} className="p-3.5 rounded-2xl bg-[#F5F5F5] flex items-center justify-between text-xs">
                      <div>
                        <div className="font-extrabold">{o.orderNumber}</div>
                        <div className="text-[#141414]/60">{o.shippingName}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-extrabold">{formatPrice(o.totalCents)}</div>
                        <div className="text-[#FF5500] font-bold">{ORDER_STATUS_LABELS[o.status]}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-white rounded-3xl p-7 border border-[#141414]/5 space-y-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#FF5500]" />
                  <h2 className="text-lg font-extrabold">Low-Stock Alerts</h2>
                </div>
                {overview.lowStockItems.length === 0 ? (
                  <p className="text-xs text-[#141414]/60">All flavors are well stocked.</p>
                ) : (
                  <div className="space-y-2.5">
                    {overview.lowStockItems.map((inv) => (
                      <div key={inv.id} className="p-3 rounded-2xl bg-[#FF5500]/10 flex justify-between text-xs font-bold">
                        <span>{inv.product.name}</span>
                        <span className="text-[#FF5500]">{inv.stockQuantity} left</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {tab === "orders" && (
          <div className="bg-white rounded-3xl p-7 border border-[#141414]/5 space-y-5">
            <h2 className="text-xl font-extrabold">All Orders ({orders.length})</h2>
            <div className="space-y-3">
              {orders.map((o) => (
                <div key={o.id} className="p-4 rounded-2xl bg-[#F5F5F5] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                  <div className="space-y-1">
                    <div className="font-extrabold text-sm">
                      {o.orderNumber} — {formatPrice(o.totalCents)}
                    </div>
                    <div className="text-[#141414]/65">
                      {o.shippingName} • {o.shippingCity} {o.shippingPostalCode}
                      {o.isGift ? " • 🎁 Gift Order" : ""}
                    </div>
                  </div>
                  <select
                    value={o.status}
                    onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                    className="px-4 py-2 rounded-full bg-white font-bold text-xs border border-[#141414]/10 cursor-pointer"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {ORDER_STATUS_LABELS[st]}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "inventory" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-3xl p-7 border border-[#141414]/5 space-y-4">
              <h2 className="text-xl font-extrabold">Live Stock Levels</h2>
              <div className="space-y-2.5">
                {inventory.map((inv) => (
                  <div key={inv.id} className="p-3.5 rounded-2xl bg-[#F5F5F5] flex items-center justify-between text-xs">
                    <span className="font-bold">{inv.product.name}</span>
                    <span className={`font-extrabold ${inv.stockQuantity <= 10 ? "text-[#FF5500]" : "text-emerald-700"}`}>
                      {inv.stockQuantity} units
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <form onSubmit={createBatch} className="bg-white rounded-3xl p-7 border border-[#141414]/5 space-y-4">
                <div className="flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#FF5500]" />
                  <h3 className="text-lg font-extrabold">Log Production Batch</h3>
                </div>
                <select
                  value={batchForm.productId}
                  onChange={(e) => setBatchForm({ ...batchForm, productId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F5F5F5] text-xs font-bold"
                >
                  {inventory.map((inv) => (
                    <option key={inv.product.id} value={inv.product.id}>
                      {inv.product.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={batchForm.quantity}
                  onChange={(e) => setBatchForm({ ...batchForm, quantity: e.target.value })}
                  placeholder="Quantity baked"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F5F5F5] text-xs font-bold"
                />
                <input
                  type="text"
                  value={batchForm.notes}
                  onChange={(e) => setBatchForm({ ...batchForm, notes: e.target.value })}
                  placeholder="Batch notes"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F5F5F5] text-xs"
                />
                <button type="submit" className="w-full py-3 rounded-full bg-[#FF5500] text-white text-xs font-bold cursor-pointer">
                  Add Batch & Restock
                </button>
              </form>

              <div className="bg-white rounded-3xl p-7 border border-[#141414]/5 space-y-3">
                <h3 className="text-sm font-extrabold">Recent Batches</h3>
                {batches.slice(0, 5).map((b) => (
                  <div key={b.id} className="text-xs flex justify-between border-b border-[#141414]/5 pb-2">
                    <div>
                      <div className="font-bold">{b.batchNumber}</div>
                      <div className="text-[#141414]/55">{b.product?.name}</div>
                    </div>
                    <span className="font-bold">+{b.initialQuantity}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "coupons" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-3xl p-7 border border-[#141414]/5 space-y-4">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#FF5500]" />
                <h2 className="text-xl font-extrabold">Active Coupons</h2>
              </div>
              <div className="space-y-3">
                {coupons.map((c) => (
                  <div key={c.id} className="p-4 rounded-2xl bg-[#F5F5F5] flex items-center justify-between text-xs">
                    <div>
                      <div className="font-extrabold text-[#FF5500]">{c.code}</div>
                      <div className="text-[#141414]/65">{c.description}</div>
                    </div>
                    <span className="font-bold">Used {c.usageCount}x</span>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={createCoupon} className="lg:col-span-5 bg-white rounded-3xl p-7 border border-[#141414]/5 space-y-4 h-fit">
              <h3 className="text-lg font-extrabold">Create Coupon</h3>
              <input
                required
                placeholder="Code (e.g. HEARTH20)"
                value={couponForm.code}
                onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F5F5F5] text-xs font-bold uppercase"
              />
              <input
                placeholder="Description"
                value={couponForm.description}
                onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F5F5F5] text-xs"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={couponForm.discountType}
                  onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-[#F5F5F5] text-xs font-bold"
                >
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FIXED">Fixed (paise)</option>
                </select>
                <input
                  type="number"
                  required
                  value={couponForm.discountValue}
                  onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-[#F5F5F5] text-xs font-bold"
                />
              </div>
              <button type="submit" className="w-full py-3 rounded-full bg-[#141414] text-white text-xs font-bold cursor-pointer">
                Create Coupon
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
