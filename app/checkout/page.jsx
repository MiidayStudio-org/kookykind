"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import KookyFooter from "@/components/KookyFooter";
import { ArrowRight, Gift, MapPin, ShieldCheck, CheckCircle2 } from "lucide-react";
import { formatPrice } from "@/lib/format";

export default function CheckoutPage() {
  const router = useRouter();
  const [cart, setCart] = useState(null);
  const [user, setUser] = useState(null);
  const [loyalty, setLoyalty] = useState({ pointsBalance: 0 });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [pinStatus, setPinStatus] = useState(null);

  const [form, setForm] = useState({
    guestEmail: "",
    shippingName: "",
    shippingPhone: "",
    shippingLine1: "",
    shippingLine2: "",
    shippingCity: "",
    shippingState: "",
    shippingPostalCode: "",
    shippingCountry: "IN",
    redeemPoints: 0,
    isGift: false,
    giftWrap: false,
    giftMessage: "",
    recipientName: "",
    recipientAddress: "",
    scheduledDeliveryDate: "",
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [cartRes, meRes] = await Promise.all([
          fetch("/api/cart", { cache: "no-store" }),
          fetch("/api/auth/me", { cache: "no-store" }),
        ]);
        if (!active) return;
        if (cartRes.ok) {
          const cj = await cartRes.json();
          if (active) setCart(cj.data);
        }
        if (meRes.ok) {
          const mj = await meRes.json();
          if (active && mj.data?.user) {
            setUser(mj.data.user);
            setLoyalty(mj.data.loyalty || { pointsBalance: 0 });
            const defAddr = mj.data.addresses?.[0];
            setForm((prev) => ({
              ...prev,
              shippingName: defAddr?.fullName || mj.data.user.name || "",
              shippingPhone: defAddr?.phone || mj.data.user.phone || "",
              shippingLine1: defAddr?.line1 || "",
              shippingLine2: defAddr?.line2 || "",
              shippingCity: defAddr?.city || "",
              shippingState: defAddr?.state || "",
              shippingPostalCode: defAddr?.postalCode || "",
            }));
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const checkPincode = async () => {
    if (!form.shippingPostalCode) return;
    const res = await fetch(`/api/checkout?postalCode=${encodeURIComponent(form.shippingPostalCode)}`);
    const json = await res.json();
    if (res.ok) setPinStatus(json.data);
  };

  const verifyPayment = async ({ orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature, orderNumber }) => {
    const verifyRes = await fetch("/api/payments/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature }),
    });
    const verifyJson = await verifyRes.json();
    if (!verifyRes.ok) {
      setError(verifyJson?.error?.message || "Payment verification failed");
      setSubmitting(false);
      return;
    }
    router.push(`/orders/track?order=${encodeURIComponent(orderNumber)}&confirmed=1`);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          redeemPoints: Number(form.redeemPoints) || 0,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Checkout failed");
        setSubmitting(false);
        return;
      }

      const { order, razorpay } = json.data;

      if (razorpay.isTestMode || typeof window.Razorpay === "undefined") {
        // Test mode payment verification when Razorpay keys are placeholders
        await verifyPayment({
          orderId: order.id,
          razorpayOrderId: razorpay.orderId,
          razorpayPaymentId: `pay_test_${Date.now()}`,
          razorpaySignature: "test_verified_signature",
          orderNumber: order.orderNumber,
        });
        return;
      }

      const rzp = new window.Razorpay({
        key: razorpay.keyId,
        amount: razorpay.amount,
        currency: razorpay.currency,
        name: "KOOKY + KIND",
        description: `Order ${order.orderNumber}`,
        order_id: razorpay.orderId,
        handler: async (response) => {
          await verifyPayment({
            orderId: order.id,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
            orderNumber: order.orderNumber,
          });
        },
        prefill: {
          name: form.shippingName,
          email: user?.email || form.guestEmail,
          contact: form.shippingPhone,
        },
        theme: { color: "#FF5500" },
        modal: {
          ondismiss: () => {
            setError("Payment was cancelled. Your order is saved as pending.");
            setSubmitting(false);
          },
        },
      });
      rzp.open();
    } catch {
      setError("Network error during checkout");
      setSubmitting(false);
    }
  };

  const items = cart?.items || [];
  const giftFee = form.isGift && form.giftWrap ? 4900 : 0;
  const loyaltyDiscount = (Number(form.redeemPoints) || 0) * 100;
  const estimatedTotal = Math.max(100, (cart?.totalCents || 0) + giftFee - loyaltyDiscount);

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#141414]">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <Navbar cartCount={cart?.itemCount || 0} onOpenCart={() => {}} />

      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10 space-y-8">
        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF5500]">
            SECURE CHECKOUT
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight">Complete your order.</h1>
        </div>

        {loading ? (
          <div className="h-96 rounded-3xl bg-white animate-pulse" />
        ) : items.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center space-y-4 border border-[#141414]/5">
            <h2 className="text-2xl font-extrabold">Your bag is empty</h2>
            <p className="text-xs text-[#141414]/60">Add cookies or build a custom box before checking out.</p>
            <Link href="/products" className="inline-flex px-6 py-3 rounded-full bg-[#FF5500] text-white text-xs font-bold">
              Browse Flavors →
            </Link>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Form */}
            <div className="lg:col-span-7 space-y-6">
              {!user && (
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#141414]/5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold">Guest Contact</h2>
                    <Link href="/login" className="text-xs font-bold text-[#FF5500] hover:underline">
                      Already a member? Sign in →
                    </Link>
                  </div>
                  <input
                    type="email"
                    required
                    value={form.guestEmail}
                    onChange={(e) => setForm({ ...form, guestEmail: e.target.value })}
                    placeholder="Email for order confirmation & tracking"
                    className="w-full px-4 py-3 rounded-xl bg-[#F5F5F5] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
                  />
                </div>
              )}

              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#141414]/5 space-y-4">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#FF5500]" />
                  <h2 className="text-lg font-extrabold">Delivery Address</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={form.shippingName}
                    onChange={(e) => setForm({ ...form, shippingName: e.target.value })}
                    placeholder="Full name"
                    className="px-4 py-3 rounded-xl bg-[#F5F5F5] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
                  />
                  <input
                    type="tel"
                    required
                    value={form.shippingPhone}
                    onChange={(e) => setForm({ ...form, shippingPhone: e.target.value })}
                    placeholder="Phone number"
                    className="px-4 py-3 rounded-xl bg-[#F5F5F5] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
                  />
                </div>

                <input
                  type="text"
                  required
                  value={form.shippingLine1}
                  onChange={(e) => setForm({ ...form, shippingLine1: e.target.value })}
                  placeholder="Street address, apartment, suite"
                  className="w-full px-4 py-3 rounded-xl bg-[#F5F5F5] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="text"
                    required
                    value={form.shippingCity}
                    onChange={(e) => setForm({ ...form, shippingCity: e.target.value })}
                    placeholder="City"
                    className="px-4 py-3 rounded-xl bg-[#F5F5F5] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
                  />
                  <input
                    type="text"
                    required
                    value={form.shippingState}
                    onChange={(e) => setForm({ ...form, shippingState: e.target.value })}
                    placeholder="State"
                    className="px-4 py-3 rounded-xl bg-[#F5F5F5] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={form.shippingPostalCode}
                      onChange={(e) => setForm({ ...form, shippingPostalCode: e.target.value })}
                      onBlur={checkPincode}
                      placeholder="PIN / ZIP"
                      className="w-full px-4 py-3 rounded-xl bg-[#F5F5F5] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
                    />
                  </div>
                </div>
                {pinStatus && (
                  <div className={`text-xs font-semibold flex items-center gap-1.5 ${pinStatus.serviceable ? "text-emerald-700" : "text-[#FF5500]"}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{pinStatus.serviceable ? pinStatus.estimatedWindow : pinStatus.message}</span>
                  </div>
                )}
              </div>

              {/* Gift Order Options */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#141414]/5 space-y-4">
                <label className="flex items-center justify-between cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <Gift className="w-4 h-4 text-[#FF5500]" />
                    <span className="text-sm font-extrabold">Sending as a Gift?</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.isGift}
                    onChange={(e) => setForm({ ...form, isGift: e.target.checked })}
                    className="w-4 h-4 accent-[#FF5500]"
                  />
                </label>

                {form.isGift && (
                  <div className="space-y-3 pt-2 border-t border-[#141414]/10">
                    <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.giftWrap}
                        onChange={(e) => setForm({ ...form, giftWrap: e.target.checked })}
                        className="accent-[#FF5500]"
                      />
                      <span>Add signature ribbon & foil gift box (+₹49)</span>
                    </label>
                    <input
                      type="text"
                      value={form.recipientName}
                      onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
                      placeholder="Recipient name"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#F5F5F5] text-xs"
                    />
                    <input
                      type="date"
                      value={form.scheduledDeliveryDate}
                      onChange={(e) => setForm({ ...form, scheduledDeliveryDate: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#F5F5F5] text-xs"
                    />
                    <textarea
                      rows={2}
                      value={form.giftMessage}
                      onChange={(e) => setForm({ ...form, giftMessage: e.target.value })}
                      placeholder="Handwritten card message..."
                      className="w-full px-4 py-2.5 rounded-xl bg-[#F5F5F5] text-xs"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Right Order Summary */}
            <div className="lg:col-span-5 bg-[#141414] text-white rounded-3xl p-7 sm:p-8 space-y-6 sticky top-24">
              <h2 className="text-xl font-extrabold">Order Summary</h2>

              <div className="space-y-3 max-h-60 overflow-y-auto pr-1 text-xs">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between gap-4">
                    <span className="text-white/80">
                      {item.quantity}x {item.name}
                    </span>
                    <span className="font-bold">{formatPrice(item.lineTotalCents)}</span>
                  </div>
                ))}
              </div>

              {user && loyalty.pointsBalance > 0 && (
                <div className="p-3.5 rounded-2xl bg-white/10 space-y-2 text-xs">
                  <div className="flex justify-between font-bold">
                    <span>Cookie Points Available</span>
                    <span className="text-[#FF5500]">{loyalty.pointsBalance} pts</span>
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={loyalty.pointsBalance}
                    value={form.redeemPoints}
                    onChange={(e) => setForm({ ...form, redeemPoints: e.target.value })}
                    placeholder="Points to redeem (1 pt = ₹1)"
                    className="w-full px-3 py-2 rounded-xl bg-black/40 text-white text-xs focus:outline-none"
                  />
                </div>
              )}

              <div className="space-y-2 pt-4 border-t border-white/10 text-xs">
                <div className="flex justify-between text-white/65">
                  <span>Subtotal</span>
                  <span>{formatPrice(cart.subtotalCents)}</span>
                </div>
                {cart.discountCents > 0 && (
                  <div className="flex justify-between text-[#FF5500]">
                    <span>Coupon ({cart.coupon?.code})</span>
                    <span>-{formatPrice(cart.discountCents)}</span>
                  </div>
                )}
                {loyaltyDiscount > 0 && (
                  <div className="flex justify-between text-[#FF5500]">
                    <span>Loyalty Points</span>
                    <span>-{formatPrice(loyaltyDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-white/65">
                  <span>Delivery</span>
                  <span>{cart.deliveryFeeCents === 0 ? "FREE" : formatPrice(cart.deliveryFeeCents)}</span>
                </div>
                {giftFee > 0 && (
                  <div className="flex justify-between text-white/65">
                    <span>Gift Wrap</span>
                    <span>{formatPrice(giftFee)}</span>
                  </div>
                )}
                <div className="flex justify-between text-white/65">
                  <span>GST (5%)</span>
                  <span>{formatPrice(cart.taxCents)}</span>
                </div>
                <div className="flex justify-between text-lg font-extrabold pt-2 border-t border-white/10">
                  <span>Total Payable</span>
                  <span>{formatPrice(estimatedTotal)}</span>
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-[#FF5500]/20 text-[#FF5500] text-xs font-semibold">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-full bg-[#FF5500] hover:bg-[#E64D00] disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{submitting ? "Processing..." : `Pay ${formatPrice(estimatedTotal)}`}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>

      <KookyFooter />
    </div>
  );
}
