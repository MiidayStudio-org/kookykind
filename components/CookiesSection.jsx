"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Plus } from "lucide-react";
import { formatPrice } from "@/lib/format";

export default function CookiesSection({ products = [], onAddToCart }) {
  const sectionRef = useRef(null);
  const displayProducts = products.slice(0, 4);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".cookies-header", {
        y: 18,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 84%",
          once: true,
        },
      });

      gsap.from(".cookie-card-reveal", {
        y: 48,
        opacity: 0,
        scale: 0.96,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".cookies-grid",
          start: "top 84%",
          once: true,
        },
      });

      gsap.from(".cookie-card-img-wrap", {
        scale: 1.14,
        duration: 1.1,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".cookies-grid",
          start: "top 84%",
          once: true,
        },
      });
    }, sectionRef);

    // Subtle alternating scroll-scrub drift across cards on desktop
    mm.add("(prefers-reduced-motion: no-preference) and (min-width: 1024px)", () => {
      const cards = gsap.utils.toArray(".cookie-card-drift");
      cards.forEach((card, i) => {
        const fromY = i % 2 === 0 ? 18 : -10;
        const toY = i % 2 === 0 ? -14 : 16;
        gsap.fromTo(
          card,
          { y: fromY },
          {
            y: toY,
            ease: "none",
            scrollTrigger: {
              trigger: ".cookies-grid",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => mm.revert();
  }, [displayProducts.length]);

  return (
    <section
      ref={sectionRef}
      id="menu"
      className="w-full bg-[#FAF8F5] text-[#141414] py-12 sm:py-16"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-6">
        
        {/* Section Header Row */}
        <div className="cookies-header space-y-5">
          <div className="h-px w-full bg-[#141414]/12" />
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#6B1214]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6B1214]" />
              <span>03 — Signature Flavors</span>
            </div>
            <Link
              href="/products"
              className="text-xs font-bold text-[#141414] hover:text-[#6B1214] inline-flex items-center gap-1.5 transition-colors"
            >
              <span>View all cookies</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* 4-Column Dark-Overlay Rounded Image Cards */}
        <div className="cookies-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {displayProducts.map((product, idx) => {
            const imgUrl = product.images?.[0]?.url || "/images/hero-molten.jpg";
            const categoryLabel = product.category?.name?.split(" ")[0] || "Hearth";
            const isAccentMood = idx === 0;

            return (
              <div key={product.id || product.slug} className="cookie-card-drift will-change-transform">
                <div
                  className={`cookie-card-reveal group relative h-[320px] sm:h-[340px] rounded-2xl overflow-hidden shadow-sm border border-[#141414]/8 will-change-transform ${
                    isAccentMood ? "bg-[#6B1214]" : "bg-[#141414]"
                  }`}
                >
                  <div className="cookie-card-img-wrap absolute inset-0 will-change-transform">
                    <Image
                      src={imgUrl}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className={`object-cover transition-transform duration-700 group-hover:scale-105 ${
                        isAccentMood ? "mix-blend-multiply opacity-85" : "opacity-85"
                      }`}
                    />
                  </div>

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
                    className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-[#FAF8F5]/95 hover:bg-[#6B1214] text-[#141414] hover:text-white flex items-center justify-center transition-colors cursor-pointer shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                  </button>

                  {/* Bottom Info & Arrow Link to Product Detail */}
                  <Link
                    href={`/products/${product.slug}`}
                    className="absolute bottom-4 left-4 right-4 z-10 flex items-end justify-between gap-2 text-white"
                  >
                    <div className="space-y-0.5">
                      <h3 className="text-sm font-bold leading-snug group-hover:text-[#FAF8F5] transition-colors">
                        {product.name}
                      </h3>
                      <div className="text-xs text-white/75 font-semibold">
                        {formatPrice(product.priceCents)}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-white/80 group-hover:translate-x-1 transition-transform flex-shrink-0" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
