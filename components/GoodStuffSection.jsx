"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function GoodStuffSection() {
  return (
    <section id="press" className="w-full bg-[#F5F5F5] text-[#141414] py-4 sm:py-6">
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        
        {/* Horizontal Press & Pantry Strip matching reference */}
        <div className="relative rounded-2xl bg-white p-7 sm:p-10 border border-[#141414]/5 overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          
          {/* Subtle light wave */}
          <div className="pointer-events-none absolute right-24 -top-12 w-64 h-64 rounded-full bg-[#F5F5F5] opacity-80" />

          <div className="space-y-2.5 max-w-sm relative z-10">
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF5500]">
              OUR STANDARDS
            </div>
            <h3 className="text-2xl font-extrabold tracking-tight text-[#141414]">
              Trusted by leading kitchens.
            </h3>
            <p className="text-xs text-[#141414]/60 leading-relaxed">
              We bake with 100% traceable couverture chocolate, organic pasture eggs, and zero preservatives.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 sm:gap-10 relative z-10">
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-[#141414]/80">EATER</span>
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-[#141414]/80">BON APPÉTIT</span>
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-[#141414]/80">TIMEOUT</span>
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-[#141414]/80">VOGUE</span>

            <Link
              href="/products"
              aria-label="Explore all flavors"
              className="w-9 h-9 rounded-full bg-[#F5F5F5] hover:bg-[#141414] hover:text-white text-[#141414] flex items-center justify-center transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

        </div>

      </div>
    </section>
  );
}
