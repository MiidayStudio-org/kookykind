"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { formatPrice } from "@/lib/format";

export default function CookiesSection({ products = [], onAddToCart }) {
  const displayProducts = products.slice(0, 4);

  return (
    <section id="menu" className="w-full bg-[#F5F5F5] text-[#141414] py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-6">
        
        {/* Section Header Row */}
        <div className="flex items-center justify-between">
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#141414]/70">
            SIGNATURE FLAVORS
          </div>
          <Link
            href="/products"
            className="text-xs font-bold text-[#141414] hover:text-[#FF5500] inline-flex items-center gap-1.5 transition-colors"
          >
            <span>View all cookies</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 4-Column Dark-Overlay Rounded Image Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {displayProducts.map((product, idx) => {
            const imgUrl = product.images?.[0]?.url || "/images/hero-molten.jpg";
            const categoryLabel = product.category?.name?.split(" ")[0] || "Hearth";
            const isOrangeMood = idx === 0;

            return (
              <div
                key={product.id || product.slug}
                className={`group relative h-[320px] sm:h-[340px] rounded-2xl overflow-hidden shadow-xs ${
                  isOrangeMood ? "bg-[#FF5500]" : "bg-[#141414]"
                }`}
              >
                <Image
                  src={imgUrl}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className={`object-cover transition-transform duration-700 group-hover:scale-105 ${
                    isOrangeMood ? "mix-blend-multiply opacity-85" : "opacity-80"
                  }`}
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/90 via-[#141414]/20 to-transparent pointer-events-none" />

                {/* Top-left Pill Badge */}
                <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-white text-[10px] font-bold">
                    {categoryLabel}
                  </span>
                </div>

                {/* Top-right Quick Add */}
                <button
                  type="button"
                  onClick={() => onAddToCart && onAddToCart(product)}
                  title={`Add ${product.name} to cart`}
                  className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-[#FF5500] text-[#141414] hover:text-white flex items-center justify-center transition-colors cursor-pointer shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                </button>

                {/* Bottom Info & Arrow Link to Product Detail */}
                <Link
                  href={`/products/${product.slug}`}
                  className="absolute bottom-4 left-4 right-4 z-10 flex items-end justify-between gap-2 text-white"
                >
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-bold leading-snug group-hover:text-[#FF5500] transition-colors">
                      {product.name}
                    </h3>
                    <div className="text-xs text-white/75 font-semibold">
                      {formatPrice(product.priceCents)}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-white/80 group-hover:translate-x-1 transition-transform flex-shrink-0" />
                </Link>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
