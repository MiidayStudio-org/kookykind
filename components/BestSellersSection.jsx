"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function BestSellersSection() {
  return (
    <section id="bestsellers" className="w-full bg-[#F5F5F5] text-[#141414] py-4 sm:py-6">
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        
        {/* 3-Column Bento Row matching reference */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          
          {/* Card 1: Light Card with Subtle Gray Wave */}
          <Link
            href="/box-builder"
            className="group relative rounded-2xl bg-white p-7 sm:p-8 min-h-[240px] flex flex-col justify-between overflow-hidden border border-[#141414]/5 hover:shadow-md transition-all"
          >
            {/* Subtle gray sculptural wave */}
            <div className="pointer-events-none absolute -right-10 -bottom-10 w-48 h-48 rounded-full bg-gradient-to-tr from-[#E5E5E5] to-transparent opacity-80" />

            <div className="space-y-3 relative z-10 max-w-[240px]">
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF5500]">
                CUSTOM BOXES
              </div>
              <h3 className="text-xl font-extrabold leading-snug tracking-tight text-[#141414]">
                Complete craft from dough to door.
              </h3>
              <p className="text-xs text-[#141414]/60 leading-relaxed">
                Curate 4, 6, 9, or 12 warm hearth cookies in one custom gift-ready box.
              </p>
            </div>

            <div className="relative z-10 pt-4">
              <span className="w-8 h-8 rounded-full bg-[#141414] group-hover:bg-[#FF5500] text-white flex items-center justify-center transition-colors">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>

          {/* Card 2: Deep Charcoal Card (#141414) */}
          <Link
            href="/products?sort=popular"
            className="group relative rounded-2xl bg-[#141414] text-white p-7 sm:p-8 min-h-[240px] flex flex-col justify-between overflow-hidden hover:shadow-md transition-all"
          >
            <div className="space-y-3 relative z-10">
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF5500]">
                BEST SELLERS
              </div>
              <h3 className="text-xl font-extrabold leading-snug tracking-tight text-white">
                Loved by cookie obsessives daily.
              </h3>
              <p className="text-xs text-white/60 leading-relaxed">
                Fresh batches pulled every 45 minutes with real Valrhona & Uji matcha.
              </p>
            </div>

            {/* 4 Minimal Badges */}
            <div className="relative z-10 pt-4 flex items-center justify-between text-[11px] font-extrabold tracking-wider text-white/80">
              <span>VALRHONA</span>
              <span>UJI</span>
              <span>MALDON</span>
              <span>CULTURED</span>
            </div>
          </Link>

          {/* Card 3: White Card with Vibrant Orange Wave */}
          <Link
            href="/products?filter=new"
            className="group relative rounded-2xl bg-white p-7 sm:p-8 min-h-[240px] flex flex-col justify-between overflow-hidden border border-[#141414]/5 hover:shadow-md transition-all"
          >
            {/* Vibrant orange right-edge wave */}
            <div className="pointer-events-none absolute -right-12 top-0 bottom-0 w-36 bg-gradient-to-l from-[#FF5500] via-[#FF5500]/80 to-transparent rounded-l-full opacity-90" />

            <div className="space-y-3 relative z-10 max-w-[210px]">
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF5500]">
                NEW DROPS
              </div>
              <h3 className="text-xl font-extrabold leading-snug tracking-tight text-[#141414]">
                Follow our seasonal drops.
              </h3>
              <p className="text-xs text-[#141414]/60 leading-relaxed">
                Limited weekend batches, molten collaborations, and gift boxes.
              </p>
            </div>

            <div className="relative z-10 pt-4">
              <span className="w-8 h-8 rounded-full bg-[#141414] group-hover:bg-[#FF5500] text-white flex items-center justify-center transition-colors">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>

        </div>

      </div>
    </section>
  );
}
