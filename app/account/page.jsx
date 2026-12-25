"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import KookyFooter from "@/components/KookyFooter";
import { LogOut, Package, MapPin, Heart, Sparkles, Plus, Trash2, ArrowRight } from "lucide-react";
import { formatPrice, ORDER_STATUS_LABELS } from "@/lib/format";

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loyalty, setLoyalty] = useState({ pointsBalance: 0, lifetimePoints: 0 });
  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    line1: "",
    city: "",
    state: "",
    postalCode: "",
  });

  const loadAccount = useCallback(async () => {
    setLoading(true);
    try {
      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      const meJson = await meRes.json();
      if (!meJson.data?.user) {
        router.push("/login");
        return;
      }
      setUser(meJson.data.user);
      setLoyalty(meJson.data.loyalty || { pointsBalance: 0, lifetimePoints: 0 });
      setAddresses(meJson.data.addresses || []);

      const [ordRes, wishRes] = await Promise.all([
        fetch("/api/orders", { cache: "no-store" }),
        fetch("/api/wishlist", { cache: "no-store" }),
      ]);
      if (ordRes.ok) {
        const oj = await ordRes.json();
        setOrders(oj.data?.orders || []);
      }
      if (wishRes.ok) {
        const wj = await wishRes.json();
        setWishlist(wj.data?.items || []);
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const meRes = await fetch("/api/auth/me", { cache: "no-store" });
        const meJson = await meRes.json();
        if (!active) return;
        if (!meJson.data?.user) {
          router.push("/login");
          return;
        }
        setUser(meJson.data.user);
        setLoyalty(meJson.data.loyalty || { pointsBalance: 0, lifetimePoints: 0 });
        setAddresses(meJson.data.addresses || []);

        const [ordRes, wishRes] = await Promise.all([
          fetch("/api/orders", { cache: "no-store" }),
          fetch("/api/wishlist", { cache: "no-store" }),
        ]);
        if (!active) return;
        if (ordRes.ok) {
          const oj = await ordRes.json();
          if (active) setOrders(oj.data?.orders || []);
        }
        if (wishRes.ok) {
          const wj = await wishRes.json();
          if (active) setWishlist(wj.data?.items || []);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addrForm),
    });
    if (res.ok) {
      setShowAddrForm(false);
      setAddrForm({ label: "Home", fullName: "", phone: "", line1: "", city: "", state: "", postalCode: "" });
      loadAccount();
    }
  };

  const handleDeleteAddress = async (id) => {
    await fetch(`/api/account/addresses?id=${id}`, { method: "DELETE" });
    loadAccount();
  };

  const handleReorder = async (order) => {
    for (const item of order.items || []) {
      if (!item.isCustomBox && item.productId) {
        await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
          }),
        });
      }
    }
    router.push("/checkout");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F5F5]">
        <Navbar cartCount={0} onOpenCart={() => {}} />
        <div className="max-w-6xl mx-auto px-6 py-16">
          <div className="h-64 rounded-3xl bg-white animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#141414]">
      <Navbar cartCount={0} onOpenCart={() => {}} />

      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF5500]">
              COOKIE CLUB MEMBER
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Welcome back, {user?.name}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {(user?.role === "ADMIN" || user?.role === "BAKER") && (
              <Link
                href="/admin"
                className="px-5 py-2.5 rounded-full bg-[#141414] text-white text-xs font-bold"
              >
                Open Admin →
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="px-5 py-2.5 rounded-full bg-white border border-[#141414]/10 hover:bg-[#141414] hover:text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>

        {/* Top Stats Bento */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-3xl bg-[#141414] text-white p-7 space-y-2">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-white/60">
              <Sparkles className="w-3.5 h-3.5 text-[#FF5500]" />
              <span>LOYALTY BALANCE</span>
            </div>
            <div className="text-4xl font-extrabold">{loyalty.pointsBalance} pts</div>
            <div className="text-xs text-white/60">
              Worth {formatPrice(loyalty.pointsBalance * 100)} at checkout
            </div>
          </div>

          <div className="rounded-3xl bg-white p-7 border border-[#141414]/5 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#141414]/55">
              REFERRAL CODE
            </div>
            <div className="text-xl font-extrabold tracking-tight text-[#FF5500] break-all">
              {user?.referralCode}
            </div>
            <div className="text-xs text-[#141414]/60">Share with friends for bonus points</div>
          </div>

          <div className="rounded-3xl bg-white p-7 border border-[#141414]/5 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#141414]/55">
              TOTAL ORDERS
            </div>
            <div className="text-4xl font-extrabold">{orders.length}</div>
            <Link href="/box-builder" className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5500]">
              <span>Build another box</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Orders */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-7 border border-[#141414]/5 space-y-5">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-[#FF5500]" />
              <h2 className="text-lg font-extrabold">Order History</h2>
            </div>

            {orders.length === 0 ? (
              <p className="text-xs text-[#141414]/60 py-6">No orders yet. Your first molten batch awaits!</p>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="p-4 rounded-2xl bg-[#F5F5F5] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-extrabold">{order.orderNumber}</div>
                        <div className="text-[11px] text-[#141414]/55">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-white text-[11px] font-bold text-[#FF5500]">
                        {ORDER_STATUS_LABELS[order.status] || order.status}
                      </span>
                    </div>

                    <div className="text-xs text-[#141414]/75">
                      {order.items?.map((i) => `${i.quantity}x ${i.productName}`).join(", ")}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#141414]/10">
                      <span className="text-sm font-extrabold">{formatPrice(order.totalCents)}</span>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/orders/track?order=${order.orderNumber}`}
                          className="px-3.5 py-1.5 rounded-full bg-white text-[11px] font-bold"
                        >
                          Track
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleReorder(order)}
                          className="px-3.5 py-1.5 rounded-full bg-[#141414] text-white text-[11px] font-bold cursor-pointer"
                        >
                          Reorder
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Addresses & Wishlist */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-7 border border-[#141414]/5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#FF5500]" />
                  <h2 className="text-lg font-extrabold">Saved Addresses</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddrForm(!showAddrForm)}
                  className="w-8 h-8 rounded-full bg-[#F5F5F5] flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {showAddrForm && (
                <form onSubmit={handleAddAddress} className="space-y-2.5 p-4 rounded-2xl bg-[#F5F5F5]">
                  <input
                    required
                    placeholder="Full name"
                    value={addrForm.fullName}
                    onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white text-xs"
                  />
                  <input
                    required
                    placeholder="Phone"
                    value={addrForm.phone}
                    onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white text-xs"
                  />
                  <input
                    required
                    placeholder="Street address"
                    value={addrForm.line1}
                    onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white text-xs"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      required
                      placeholder="City"
                      value={addrForm.city}
                      onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-white text-xs"
                    />
                    <input
                      required
                      placeholder="State"
                      value={addrForm.state}
                      onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-white text-xs"
                    />
                    <input
                      required
                      placeholder="PIN"
                      value={addrForm.postalCode}
                      onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-white text-xs"
                    />
                  </div>
                  <button type="submit" className="w-full py-2 rounded-full bg-[#FF5500] text-white text-xs font-bold cursor-pointer">
                    Save Address
                  </button>
                </form>
              )}

              {addresses.map((addr) => (
                <div key={addr.id} className="p-3.5 rounded-2xl bg-[#F5F5F5] flex items-start justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold">{addr.label} • {addr.fullName}</div>
                    <div className="text-[#141414]/65">{addr.line1}, {addr.city} {addr.postalCode}</div>
                  </div>
                  <button type="button" onClick={() => handleDeleteAddress(addr.id)} className="text-[#141414]/40 hover:text-[#FF5500] cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-3xl p-7 border border-[#141414]/5 space-y-4">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-[#FF5500]" />
                <h2 className="text-lg font-extrabold">Wishlist ({wishlist.length})</h2>
              </div>
              {wishlist.length === 0 ? (
                <p className="text-xs text-[#141414]/60">Tap the heart on any flavor to save it here.</p>
              ) : (
                <div className="space-y-2.5">
                  {wishlist.map((w) => (
                    <Link
                      key={w.id}
                      href={`/products/${w.product.slug}`}
                      className="flex items-center justify-between p-3 rounded-2xl bg-[#F5F5F5] text-xs font-bold hover:bg-[#141414] hover:text-white transition-colors"
                    >
                      <span>{w.product.name}</span>
                      <span>{formatPrice(w.product.priceCents)} →</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <KookyFooter />
    </div>
  );
}
