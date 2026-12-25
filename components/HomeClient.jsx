"use client";

import { useState, useEffect, useCallback } from "react";
import Navbar from "@/components/Navbar";
import KookyHeroSection from "@/components/KookyHeroSection";
import AboutStorySection from "@/components/AboutStorySection";
import BrandBentoSection from "@/components/BrandBentoSection";
import BestSellersSection from "@/components/BestSellersSection";
import KookyFooter from "@/components/KookyFooter";
import CartDrawer from "@/components/CartDrawer";

export default function HomeClient() {
  const [cart, setCart] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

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
    let active = true;
    fetch("/api/cart", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json) setCart(json.data);
      })
      .catch(() => {
        // Ignore network failure on initial load
      });
    return () => {
      active = false;
    };
  }, []);

  return (
      <main className="relative min-h-screen bg-[#FAF8F5] text-[#141414] font-sans selection:bg-[#6B1214] selection:text-white">
        <Navbar
          cartCount={cart?.itemCount || 0}
          onOpenCart={() => setIsCartOpen(true)}
        />

        <KookyHeroSection />

        <AboutStorySection />

        <BrandBentoSection />

        <BestSellersSection />

        <KookyFooter />

        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          cart={cart}
          onRefreshCart={refreshCart}
        />
      </main>
  );
}
