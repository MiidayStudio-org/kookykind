"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import KookyFooter from "@/components/KookyFooter";
import CartDrawer from "@/components/CartDrawer";
import { Plus, Minus, Trash2, ArrowRight, PackageCheck } from "lucide-react";
import { formatPrice } from "@/lib/format";

const BOX_OPTIONS = [
  { size: 4, label: "4-Pack", discountText: "Standard" },
  { size: 6, label: "6-Pack", discountText: "5% Off" },
  { size: 9, label: "9-Pack", discountText: "10% Off" },
  { size: 12, label: "12-Pack", discountText: "15% Off" },
];

const DISCOUNTS = { 4: 0, 6: 0.05, 9: 0.1, 12: 0.15 };

export default function BoxBuilderPage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [boxSize, setBoxSize] = useState(6);
  const [selections, setSelections] = useState({});
  const [cart, setCart] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const refreshCart = useCallback(async () => {
    const res = await fetch("/api/cart", { cache: "no-store" }).catch(() => null);
    if (res?.ok) {
      const json = await res.json();
      setCart(json.data);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/cart", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (active && j) setCart(j.data);
      })
      .catch(() => {});
    fetch("/api/products?filter=box&limit=24")
      .then((r) => r.json())
      .then((j) => {
        if (active) setProducts(j.data?.products || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const totalSelected = Object.values(selections).reduce((s, q) => s + q, 0);
  const remainingSlots = Math.max(0, boxSize - totalSelected);

  const handleSizeChange = (newSize) => {
    setBoxSize(newSize);
    setError("");
    if (totalSelected > newSize) {
      // Trim excess cleanly
      const next = {};
      let count = 0;
      for (const [id, qty] of Object.entries(selections)) {
        if (count >= newSize) break;
        const allowed = Math.min(qty, newSize - count);
        if (allowed > 0) {
          next[id] = allowed;
          count += allowed;
        }
      }
      setSelections(next);
    }
  };

  const addCookie = (product) => {
    if (remainingSlots <= 0) return;
    const stock = product.inventory?.stockQuantity ?? 0;
    const current = selections[product.id] || 0;
    if (current + 1 > stock) return;
    setSelections({ ...selections, [product.id]: current + 1 });
  };

  const removeCookie = (productId) => {
    const current = selections[productId] || 0;
    if (current <= 1) {
      const next = { ...selections };
      delete next[productId];
      setSelections(next);
    } else {
      setSelections({ ...selections, [productId]: current - 1 });
    }
  };

  const rawPriceCents = products.reduce((sum, p) => {
    return sum + (selections[p.id] || 0) * p.priceCents;
  }, 0);
  const finalPriceCents = Math.round(rawPriceCents * (1 - (DISCOUNTS[boxSize] || 0)));

  const handleAddBox = async () => {
    if (totalSelected !== boxSize) return;
    setSubmitting(true);
    setError("");
    try {
      const payload = {
        boxSize,
        selections: Object.entries(selections).map(([productId, quantity]) => ({
          productId,
          quantity,
        })),
      };
      const res = await fetch("/api/box-builder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Could not add box");
        return;
      }
      setCart(json.data);
      setSelections({});
      setIsCartOpen(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#141414]">
      <Navbar cartCount={cart?.itemCount || 0} onOpenCart={() => setIsCartOpen(true)} />

      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10 space-y-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF5500]">
              CUSTOM COOKIE BOX BUILDER
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
              Curate your batch.
            </h1>
            <p className="text-sm text-[#141414]/65 max-w-lg">
              Pick your box size and fill every slot with warm molten flavors. Save up to 15% on larger boxes.
            </p>
          </div>

          {/* Box Size Selector */}
          <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-full border border-[#141414]/10">
            {BOX_OPTIONS.map((opt) => (
              <button
                key={opt.size}
                type="button"
                onClick={() => handleSizeChange(opt.size)}
                className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                  boxSize === opt.size
                    ? "bg-[#141414] text-white"
                    : "text-[#141414]/70 hover:text-[#141414]"
                }`}
              >
                {opt.label}{" "}
                <span className={boxSize === opt.size ? "text-[#FF5500]" : "text-[#141414]/45"}>
                  ({opt.discountText})
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Flavor Picker */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {loading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="h-44 rounded-2xl bg-white animate-pulse" />
              ))
            ) : (
              products.map((product) => {
                const qty = selections[product.id] || 0;
                const stock = product.inventory?.stockQuantity ?? 0;
                const imgUrl = product.images?.[0]?.url || "/images/hero-molten.jpg";

                return (
                  <div
                    key={product.id}
                    className={`rounded-2xl bg-white p-4 border transition-all flex gap-4 items-center ${
                      qty > 0 ? "border-[#FF5500]" : "border-[#141414]/5"
                    }`}
                  >
                    <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-[#141414] flex-shrink-0">
                      <Image src={imgUrl} alt={product.name} fill sizes="96px" className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <h3 className="text-sm font-extrabold truncate">{product.name}</h3>
                      <p className="text-[11px] text-[#141414]/60 line-clamp-2">{product.tagline}</p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs font-extrabold">{formatPrice(product.priceCents)}</span>
                        {stock === 0 ? (
                          <span className="text-[10px] font-bold text-[#FF5500]">Sold Out</span>
                        ) : (
                          <div className="flex items-center gap-2 bg-[#F5F5F5] rounded-full px-2.5 py-1">
                            <button
                              type="button"
                              disabled={qty === 0}
                              onClick={() => removeCookie(product.id)}
                              className="w-5 h-5 rounded-full hover:bg-white disabled:opacity-30 flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-extrabold w-4 text-center">{qty}</span>
                            <button
                              type="button"
                              disabled={remainingSlots === 0 || qty >= stock}
                              onClick={() => addCookie(product)}
                              className="w-5 h-5 rounded-full bg-[#141414] hover:bg-[#FF5500] disabled:opacity-30 text-white flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right: Visual Box Summary */}
          <div className="lg:col-span-4 bg-[#141414] text-white rounded-3xl p-7 space-y-6 sticky top-24">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">
                  YOUR {boxSize}-PACK BOX
                </div>
                <h2 className="text-2xl font-extrabold">
                  {remainingSlots === 0
                    ? "Box is ready!"
                    : `${remainingSlots} slot${remainingSlots > 1 ? "s" : ""} left`}
                </h2>
              </div>
              <PackageCheck className={`w-6 h-6 ${remainingSlots === 0 ? "text-[#FF5500]" : "text-white/30"}`} />
            </div>

            {/* Visual Slot Grid */}
            <div className="grid grid-cols-4 gap-2">
              {[...Array(boxSize)].map((_, idx) => {
                const flatList = [];
                for (const [pid, qty] of Object.entries(selections)) {
                  const p = products.find((x) => x.id === pid);
                  for (let k = 0; k < qty; k++) {
                    flatList.push(p);
                  }
                }
                const slotProduct = flatList[idx];
                return (
                  <div
                    key={idx}
                    className={`aspect-square rounded-xl overflow-hidden flex items-center justify-center border ${
                      slotProduct
                        ? "border-[#FF5500] bg-white/10"
                        : "border-dashed border-white/20 bg-white/5"
                    }`}
                  >
                    {slotProduct ? (
                      <div className="relative w-full h-full">
                        <Image
                          src={slotProduct.images?.[0]?.url || "/images/hero-molten.jpg"}
                          alt={slotProduct.name}
                          fill
                          sizes="60px"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <span className="text-[10px] font-bold text-white/25">{idx + 1}</span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Selected List */}
            {totalSelected > 0 && (
              <div className="space-y-2 pt-2 border-t border-white/10 text-xs">
                {Object.entries(selections).map(([pid, qty]) => {
                  const p = products.find((x) => x.id === pid);
                  if (!p) return null;
                  return (
                    <div key={pid} className="flex items-center justify-between">
                      <span className="text-white/80 truncate pr-2">
                        {qty}x {p.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = { ...selections };
                          delete next[pid];
                          setSelections(next);
                        }}
                        className="text-white/40 hover:text-[#FF5500] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-3 border-t border-white/10 space-y-1">
              {rawPriceCents > finalPriceCents && (
                <div className="flex justify-between text-xs text-white/50">
                  <span>Bundle Savings</span>
                  <span className="text-[#FF5500]">-{formatPrice(rawPriceCents - finalPriceCents)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline">
                <span className="text-xs text-white/60">Box Total</span>
                <span className="text-2xl font-extrabold">{formatPrice(finalPriceCents)}</span>
              </div>
            </div>

            {error && <div className="text-xs text-[#FF5500] font-semibold">{error}</div>}

            <button
              type="button"
              disabled={totalSelected !== boxSize || submitting}
              onClick={handleAddBox}
              className="w-full py-3.5 rounded-full bg-[#FF5500] hover:bg-[#E64D00] disabled:opacity-40 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>
                {submitting
                  ? "Adding Box..."
                  : remainingSlots === 0
                  ? "Add Box to Bag"
                  : `Pick ${remainingSlots} more cookie${remainingSlots > 1 ? "s" : ""}`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <KookyFooter />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onRefreshCart={refreshCart}
      />
    </div>
  );
}
