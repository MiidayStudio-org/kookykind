"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight, Play } from "lucide-react";

export default function KookyHeroSection() {
  const containerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      id="hero"
      className="relative w-full bg-[#F5F5F5] text-[#141414] overflow-hidden pt-8 pb-16 sm:pt-12 sm:pb-20"
    >
      {/* Massive Subtle Background Watermark */}
      <div className="pointer-events-none select-none absolute bottom-0 left-6 right-0 text-[18vw] sm:text-[15vw] font-extrabold leading-[0.8] tracking-tighter text-[#141414]/[0.04] whitespace-nowrap">
        Cookies
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          
          {/* Left Column: Eyebrow + Bold Headline + Subtitle + Pill CTA */}
          <div className="lg:col-span-6 space-y-6">
            <div className="hero-stagger flex items-center gap-4 text-xs font-semibold text-[#141414]/65">
              <span>Artisanal bakehouse</span>
              <span className="w-12 h-[1px] bg-[#141414]/20" />
            </div>

            <h1 className="hero-stagger text-5xl sm:text-6xl lg:text-[68px] font-extrabold leading-[1.02] tracking-tight text-[#141414]">
              Cookies <br />
              in motion.
            </h1>

            <p className="hero-stagger text-sm sm:text-base text-[#141414]/65 max-w-md leading-relaxed">
              Hand-chopped 70% Belgian chocolate, cultured French brown butter, and volcanic molten cores baked fresh daily.
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/products"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs sm:text-sm font-bold transition-all shadow-sm hover:scale-[1.02]"
              >
                <span>Order fresh batch</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/box-builder"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white hover:bg-[#141414] hover:text-white text-[#141414] text-xs sm:text-sm font-bold transition-colors border border-[#141414]/10"
              >
                <span>Build a box</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Sculptural Orange Backdrop + High-Contrast Cookie Photo + Floating Media Pill */}
          <div className="lg:col-span-6 relative">
            <div className="relative h-[380px] sm:h-[460px] w-full rounded-3xl overflow-hidden bg-[#FF5500] shadow-sm">
              {/* Vibrant orange architectural glow */}
              <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-[#FF7733] blur-2xl opacity-70 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-tr from-[#141414]/85 via-[#141414]/25 to-transparent z-10 pointer-events-none" />

              <Image
                src="/images/hero-molten.jpg"
                alt="Molten Belgian chocolate hearth cookie"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center mix-blend-luminosity hover:scale-105 transition-transform duration-700"
              />

              {/* Floating White Media Pill (bottom-right) */}
              <Link
                href="/box-builder"
                className="absolute bottom-5 right-5 z-20 bg-white rounded-2xl p-2 pr-3 shadow-lg flex items-center gap-3 hover:scale-[1.03] transition-transform"
              >
                <div className="relative w-14 h-10 rounded-xl overflow-hidden bg-[#141414] flex-shrink-0">
                  <Image
                    src="/images/bakehouse-batch.jpg"
                    alt="Hearth batch preview"
                    fill
                    sizes="60px"
                    className="object-cover"
                  />
                </div>
                <div className="text-left pr-1">
                  <div className="text-[11px] font-bold text-[#141414] leading-tight">
                    Custom Box Builder
                  </div>
                  <div className="text-[10px] font-semibold text-[#141414]/50">
                    4 • 6 • 9 • 12 Pack
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-[#141414] text-white flex items-center justify-center flex-shrink-0">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </div>
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
