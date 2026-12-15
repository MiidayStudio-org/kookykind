"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";

export default function JournalSection() {
  return (
    <section id="journal" className="w-full bg-[#F5F5F5] text-[#141414] py-4 sm:py-8">
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        
        {/* Dark Bottom CTA Banner matching reference */}
        <div className="relative rounded-3xl bg-[#141414] text-white overflow-hidden min-h-[280px] sm:min-h-[320px] grid grid-cols-1 lg:grid-cols-12 items-center">
          
          {/* Left Content (7 cols) */}
          <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 space-y-5 relative z-20">
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF5500]">
              START YOUR BOX
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.06] tracking-tight text-white">
              Create your own <br />
              cookie story.
            </h2>

            <p className="text-xs sm:text-sm text-white/65 max-w-md leading-relaxed">
              Build a custom 4, 6, 9, or 12-pack box for gifting, studio sprints, or late-night molten cravings.
            </p>

            <div className="pt-2">
              <Link
                href="/box-builder"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs sm:text-sm font-bold transition-colors"
              >
                <span>Build custom box</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Visual (5 cols) with Orange Sculptural Accent */}
          <div className="lg:col-span-5 relative h-64 lg:h-full min-h-[260px] bg-[#FF5500]">
            <Image
              src="/images/bakehouse-batch.jpg"
              alt="KOOKY KIND artisan cookie bakehouse"
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover object-center mix-blend-luminosity opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/40 to-transparent pointer-events-none" />

            {/* Floating Play / Track Action */}
            <Link
              href="/orders/track"
              className="absolute bottom-6 right-6 z-20 inline-flex items-center gap-3 text-white group"
            >
              <span className="w-10 h-10 rounded-full bg-white text-[#141414] group-hover:bg-[#FF5500] group-hover:text-white flex items-center justify-center shadow-lg transition-colors">
                <Play className="w-4 h-4 fill-current ml-0.5" />
              </span>
              <span className="text-xs font-bold leading-tight text-left">
                Track live <br />
                order
              </span>
            </Link>
          </div>

        </div>

      </div>
    </section>
  );
}
