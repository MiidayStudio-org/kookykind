"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

export default function KookyFooter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "footer" }),
      });
      if (res.ok) {
        setStatus("done");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <footer className="w-full bg-[#F5F5F5] text-[#141414] pt-12 pb-10 border-t border-[#141414]/5">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-10">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Brand */}
          <div className="md:col-span-4 space-y-3">
            <Link href="/" className="font-brand font-extrabold text-xl tracking-tight text-[#141414]">
              KOOKY KIND
            </Link>
            <p className="text-xs text-[#141414]/60 max-w-xs leading-relaxed">
              Artisanal hearth bakehouse crafting molten-core cookies with single-origin chocolate and cultured butter.
            </p>
          </div>

          {/* Shop Links */}
          <div className="md:col-span-2 space-y-2.5 text-xs">
            <div className="font-bold uppercase tracking-wider text-[#141414]/50 text-[10px]">Shop</div>
            <ul className="space-y-2 font-semibold text-[#141414]/80">
              <li><Link href="/products" className="hover:text-[#FF5500]">All Flavors</Link></li>
              <li><Link href="/box-builder" className="hover:text-[#FF5500]">Custom Box Builder</Link></li>
              <li><Link href="/checkout" className="hover:text-[#FF5500]">Checkout</Link></li>
              <li><Link href="/orders/track" className="hover:text-[#FF5500]">Track Order</Link></li>
            </ul>
          </div>

          {/* Account Links */}
          <div className="md:col-span-2 space-y-2.5 text-xs">
            <div className="font-bold uppercase tracking-wider text-[#141414]/50 text-[10px]">Account</div>
            <ul className="space-y-2 font-semibold text-[#141414]/80">
              <li><Link href="/account" className="hover:text-[#FF5500]">Profile & Orders</Link></li>
              <li><Link href="/login" className="hover:text-[#FF5500]">Sign In</Link></li>
              <li><Link href="/register" className="hover:text-[#FF5500]">Join Cookie Club</Link></li>
              <li><Link href="/admin" className="hover:text-[#FF5500]">Bakehouse Admin</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="md:col-span-4 space-y-3">
            <div className="font-bold uppercase tracking-wider text-[#141414]/50 text-[10px]">
              Secret Drops & 10% Off
            </div>
            <form onSubmit={handleSubscribe} className="flex items-center gap-2 bg-white p-1.5 rounded-full border border-[#141414]/10">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2 text-xs bg-transparent focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="px-4 py-2 rounded-full bg-[#141414] hover:bg-[#FF5500] text-white text-xs font-bold flex items-center gap-1 transition-colors flex-shrink-0 cursor-pointer"
              >
                {status === "done" ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Joined</span>
                  </>
                ) : (
                  <>
                    <span>Join</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          </div>

        </div>

        <div className="pt-6 border-t border-[#141414]/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#141414]/50 font-medium">
          <div>&copy; {new Date().getFullYear()} KOOKY + KIND Bakehouse. All rights reserved.</div>
          <div>482 Broome St, SoHo • Baked fresh daily</div>
        </div>

      </div>
    </footer>
  );
}
