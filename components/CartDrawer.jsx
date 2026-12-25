"use client";

import Link from "next/link";
import Image from "next/image";
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, Tag } from "lucide-react";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/format";
import { useSmoothScroll } from "@/components/SmoothScroll";

export default function CartDrawer({ isOpen, onClose, cart, onRefreshCart }) {
  const { stopScroll, startScroll } = useSmoothScroll();
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    stopScroll();
    return () => startScroll();
  }, [isOpen, stopScroll, startScroll]);

  if (!isOpen) return null;

  const items = cart?.items || [];
  const freeThreshold = cart?.freeDeliveryThresholdCents || 99900;
  const progress = Math.min(100, Math.round(((cart?.subtotalCents || 0) / freeThreshold) * 100));

  const updateQty = async (itemId, quantity) => {
    setBusy(true);
    try {
      await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, quantity }),
      });
      onRefreshCart && (await onRefreshCart());
    } finally {
      setBusy(false);
    }
  };

  const removeItem = async (itemId) => {
    setBusy(true);
    try {
      await fetch(`/api/cart?itemId=${encodeURIComponent(itemId)}`, {
        method: "DELETE",
      });
      onRefreshCart && (await onRefreshCart());
    } finally {
      setBusy(false);
    }
  };

  const applyCoupon = async (e) => {
    e.preventDefault();
    setCouponError("");
    if (!couponInput.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ couponCode: couponInput.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        setCouponError(json?.error?.message || "Invalid coupon");
      } else {
        setCouponInput("");
        onRefreshCart && (await onRefreshCart());
      }
    } finally {
      setBusy(false);
    }
  };

  const removeCoupon = async () => {
    setBusy(true);
    try {
      await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ couponCode: null }),
      });
      onRefreshCart && (await onRefreshCart());
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
      <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

      <div
        data-lenis-prevent
        className="relative w-full max-w-md bg-[#F5F5F5] h-full p-6 flex flex-col justify-between shadow-2xl z-10 overflow-hidden"
      >
        
        {/* Header */}
        <div className="flex flex-col flex-1 min-h-0">
          <div className="flex items-center justify-between pb-4 border-b border-[#141414]/10">
            <span className="text-lg font-extrabold tracking-tight text-[#141414]">
              Your Bag ({cart?.itemCount || 0})
            </span>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white hover:bg-[#141414] hover:text-white flex items-center justify-center text-[#141414] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Free delivery progress */}
          <div className="py-3">
            <div className="p-3 rounded-2xl bg-white border border-[#141414]/5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#141414]">
                <span>
                  {cart?.amountToFreeDeliveryCents === 0 && items.length > 0
                    ? "Free warm hearth delivery unlocked!"
                    : `Add ${formatPrice(cart?.amountToFreeDeliveryCents ?? freeThreshold)} for free delivery`}
                </span>
                <span className="text-[#FF5500] font-bold">{progress}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#F5F5F5] overflow-hidden">
                <div
                  className="h-full bg-[#FF5500] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Items */}
          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-[#141414] shadow-2xs">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-extrabold text-[#141414]">Your bag is empty</h4>
                <p className="text-xs text-[#141414]/60 max-w-xs">
                  Pick individual molten cookies or build a custom 4, 6, 9, or 12-pack box.
                </p>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <Link
                  href="/products"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-full bg-[#FF5500] text-white text-xs font-bold"
                >
                  Browse Cookies
                </Link>
                <Link
                  href="/box-builder"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-full bg-[#141414] text-white text-xs font-bold"
                >
                  Build a Box
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-white border border-[#141414]/5 flex items-center gap-3.5"
                >
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-[#141414] flex-shrink-0">
                    <Image
                      src={item.imageUrl || "/images/hero-molten.jpg"}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="text-xs font-bold text-[#141414] truncate">{item.name}</div>
                    <div className="text-[11px] text-[#141414]/55 truncate">{item.variantName}</div>
                    <div className="text-xs font-extrabold text-[#FF5500]">
                      {formatPrice(item.lineTotalCents)}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => removeItem(item.id)}
                      className="text-[#141414]/35 hover:text-[#FF5500] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="flex items-center gap-1.5 bg-[#F5F5F5] rounded-full px-2 py-1">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => updateQty(item.id, item.quantity - 1)}
                        className="w-5 h-5 rounded-full hover:bg-white flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => updateQty(item.id, item.quantity + 1)}
                        className="w-5 h-5 rounded-full hover:bg-white flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="pt-4 border-t border-[#141414]/10 space-y-3">
            {/* Coupon */}
            {cart?.coupon ? (
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white border border-[#FF5500]/30 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-[#141414]">
                  <Tag className="w-3.5 h-3.5 text-[#FF5500]" />
                  <span>{cart.coupon.code}</span>
                  <span className="text-[#FF5500]">(-{formatPrice(cart.discountCents)})</span>
                </div>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-[11px] font-semibold text-[#141414]/50 hover:text-[#141414] cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={applyCoupon} className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon code (e.g. KOOKY10)"
                  className="flex-1 px-3.5 py-2 rounded-full bg-white text-xs border border-[#141414]/10 focus:outline-none focus:ring-1 focus:ring-[#FF5500]"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-bold cursor-pointer"
                >
                  Apply
                </button>
              </form>
            )}
            {couponError && <div className="text-[11px] text-[#FF5500] font-semibold">{couponError}</div>}

            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#141414]/65">
                <span>Subtotal</span>
                <span>{formatPrice(cart.subtotalCents)}</span>
              </div>
              {cart.discountCents > 0 && (
                <div className="flex justify-between text-[#FF5500] font-semibold">
                  <span>Discount</span>
                  <span>-{formatPrice(cart.discountCents)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#141414]/65">
                <span>Estimated Delivery</span>
                <span>{cart.deliveryFeeCents === 0 ? "FREE" : formatPrice(cart.deliveryFeeCents)}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-[#141414] pt-1">
                <span>Total (incl. tax)</span>
                <span>{formatPrice(cart.totalCents)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={onClose}
              className="w-full py-3.5 rounded-full bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}
