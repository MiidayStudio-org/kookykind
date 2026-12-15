"use client";

import { useState, useEffect, useCallback } from "react";
import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import KookyHeroSection from "@/components/KookyHeroSection";
import AboutStorySection from "@/components/AboutStorySection";
import CookiesSection from "@/components/CookiesSection";
import BestSellersSection from "@/components/BestSellersSection";
import GoodStuffSection from "@/components/GoodStuffSection";
import JournalSection from "@/components/JournalSection";
import KookyFooter from "@/components/KookyFooter";
import CartDrawer from "@/components/CartDrawer";
import { Check } from "lucide-react";

export default function HomeClient({ initialProducts = [] }) {
  const [cart, setCart] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setCart(json.data);
      }
    } catch {
      // Ignore network failure on initial load
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const handleAddToCart = async (product) => {
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          variantId: product.variants?.[0]?.id || null,
          quantity: 1,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setCart(json.data);
        setToastMessage(`Added "${product.name}" to your bag`);
      } else {
        setToastMessage(json?.error?.message || "Could not add item");
      }
    } catch {
      setToastMessage("Network error adding item");
    }
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <SmoothScroll>
      <main className="relative min-h-screen bg-[#F5F5F5] text-[#141414] font-sans selection:bg-[#FF5500] selection:text-white">
        <Navbar
          cartCount={cart?.itemCount || 0}
          onOpenCart={() => setIsCartOpen(true)}
        />

        <KookyHeroSection />

        <AboutStorySection />

        <CookiesSection
          products={initialProducts}
          onAddToCart={handleAddToCart}
        />

        <BestSellersSection />

        <GoodStuffSection />

        <JournalSection />

        <KookyFooter />

        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#141414] text-white rounded-full px-5 py-3 shadow-xl flex items-center gap-2.5 text-xs font-bold">
            <span className="w-5 h-5 rounded-full bg-[#FF5500] flex items-center justify-center">
              <Check className="w-3 h-3 stroke-[3]" />
            </span>
            <span>{toastMessage}</span>
          </div>
        )}

        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          cart={cart}
          onRefreshCart={refreshCart}
        />
      </main>
    </SmoothScroll>
  );
}
