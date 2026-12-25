"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";

export default function BrandBentoSection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".brand-bento-meta", {
        y: 16,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
      });

      gsap.from(".brand-bento-tile", {
        y: 38,
        scale: 0.96,
        opacity: 0,
        duration: 0.85,
        stagger: 0.075,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".brand-bento-grid",
          start: "top 82%",
          once: true,
        },
      });

      // Subtle inner-frame parallax on bento photos
      const imgs = gsap.utils.toArray(".brand-bento-parallax", sectionRef.current);
      imgs.forEach((el, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        gsap.fromTo(
          el,
          { yPercent: -5 * dir, scale: 1.1 },
          {
            yPercent: 5 * dir,
            scale: 1.04,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="brand-world"
      className="relative w-full bg-[#FAF8F5] text-[#141414] py-12 sm:py-16 overflow-hidden"
    >
      {/* Seamless airy cream editorial container matching Hero & About */}
      <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-8 sm:space-y-10">
        
        {/* Top Metadata Strip */}
        <div className="space-y-5">
          <div className="h-px w-full bg-[#141414]/12" />
          <div className="flex flex-wrap items-center justify-between gap-4 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#141414]/55">
            <span className="brand-bento-meta inline-flex items-center gap-2.5 text-[#6B1214]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6B1214]" />
              <span>02 — Inside the Bakery</span>
            </span>
            <span className="brand-bento-meta">
              Boxes · Flavors · Shop
            </span>
          </div>
        </div>

        {/* BENTO GRID */}
        <div className="brand-bento-grid space-y-4 sm:space-y-5">
          
          {/* TOP ROW — 2 Equal Wide Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
            
            {/* Tile 1: Solid Deep Burgundy Wordmark Card */}
            <div className="brand-bento-tile relative h-[220px] sm:h-[260px] rounded-[22px] sm:rounded-[26px] bg-[#6B1214] overflow-hidden flex flex-col items-center justify-center text-center px-6 border border-[#6B1214]/10 shadow-sm will-change-transform">
              {/* Subtle tonal rings */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full border border-[#FAF8F5]/10"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-16 w-80 h-80 rounded-full border border-[#FAF8F5]/10"
              />

              <div className="relative z-10 space-y-3">
                <div
                  className="font-brand font-extrabold uppercase text-[#FAF8F5] tracking-[-0.04em] leading-none text-4xl sm:text-5xl lg:text-[56px]"
                  style={{ textShadow: "0 5px 0 rgba(33,16,17,0.55)" }}
                >
                  KOOKY KIND
                </div>
                <div className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#FAF8F5]/75">
                  Baked Thick. Served Warm.
                </div>
              </div>
            </div>

            {/* Tile 2: Wide Bakehouse Spread Photo + Cream Tagline Ribbon */}
            <Link
              href="/products"
              className="brand-bento-tile group relative h-[220px] sm:h-[260px] rounded-[22px] sm:rounded-[26px] bg-[#141414] overflow-hidden border border-[#141414]/8 shadow-sm will-change-transform"
            >
              <div className="brand-bento-parallax absolute inset-0 will-change-transform">
                <Image
                  src="/images/bakehouse-batch.jpg"
                  alt="Freshly baked Kooky Kind cookie assortment"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover opacity-90"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#211011]/80 via-[#211011]/20 to-transparent pointer-events-none" />

              <div className="absolute inset-0 z-10 flex flex-col items-center justify-end pb-7 px-6 gap-2.5">
                <span
                  className="font-brand font-extrabold uppercase text-[#FAF8F5] text-3xl sm:text-4xl tracking-[-0.04em] leading-none"
                  style={{ textShadow: "0 4px 18px rgba(0,0,0,0.55)" }}
                >
                  KOOKY KIND
                </span>
                <span className="px-4 py-1.5 rounded-full bg-[#FAF8F5] text-[#211011] text-xs font-serif italic font-semibold shadow-lg">
                  Warm out of the oven.
                </span>
              </div>
            </Link>
          </div>

          {/* BOTTOM ROW — 3-Column Asymmetric Grid (Col 1 tall, Col 2 & 3 split vertically) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            
            {/* Tile 3: Tall Left Cookie Portrait (spans full height) */}
            <Link
              href="/box-builder"
              className="brand-bento-tile group relative min-h-[380px] md:min-h-[450px] rounded-[22px] sm:rounded-[26px] bg-[#141414] overflow-hidden flex flex-col justify-between p-6 border border-[#141414]/8 shadow-sm will-change-transform"
            >
              <div className="brand-bento-parallax absolute inset-0 will-change-transform">
                <Image
                  src="/images/hero-molten.jpg"
                  alt="Handcrafted molten chocolate cookie gift box"
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover opacity-90"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-b from-[#211011]/35 via-transparent to-[#211011]/90 pointer-events-none" />

              <div className="relative z-10 flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-[#FAF8F5]/90 text-[#211011] text-[10px] font-bold uppercase tracking-[0.16em]">
                  Custom Boxes
                </span>
                <span className="w-8 h-8 rounded-full bg-[#FAF8F5]/20 backdrop-blur-sm border border-[#FAF8F5]/30 text-[#FAF8F5] flex items-center justify-center group-hover:bg-[#6B1214] group-hover:border-[#6B1214] transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              <div className="relative z-10 space-y-3 text-[#FAF8F5]">
                <div className="flex flex-wrap gap-1.5 text-[9px] font-bold uppercase tracking-[0.14em]">
                  {["4-Pack", "6-Pack", "9-Pack", "12-Pack"].map((pack) => (
                    <span
                      key={pack}
                      className="px-2.5 py-1 rounded-full bg-[#FAF8F5]/15 backdrop-blur-sm border border-[#FAF8F5]/20"
                    >
                      {pack}
                    </span>
                  ))}
                </div>
                <div className="space-y-1">
                  <h3 className="text-2xl font-extrabold tracking-tight leading-tight">
                    Build your own box.
                  </h3>
                  <p className="text-xs text-[#FAF8F5]/75">
                    Pick your flavors. Packed warm, ready to gift.
                  </p>
                </div>
              </div>
            </Link>

            {/* COLUMN 2: Stacked Pair (Top Photo + Bottom Burgundy Fan Card) */}
            <div className="flex flex-col gap-4 sm:gap-5">
              
              {/* Tile 4: Caramel Pretzel Craft Photo */}
              <Link
                href="/products/salted-caramel-pretzel-crisp"
                className="brand-bento-tile group relative flex-1 min-h-[210px] rounded-[22px] sm:rounded-[26px] bg-white overflow-hidden p-5 flex flex-col justify-between border border-[#141414]/8 shadow-sm will-change-transform"
              >
                <div className="brand-bento-parallax absolute inset-0 will-change-transform">
                  <Image
                    src="/images/caramel-pretzel.jpg"
                    alt="Salted caramel pretzel cookie packaging aesthetic"
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#211011]/85 via-[#211011]/20 to-transparent pointer-events-none" />

                <div className="relative z-10 self-end">
                  <span className="px-2.5 py-1 rounded-full bg-[#FAF8F5]/90 text-[#6B1214] text-[9px] font-extrabold uppercase tracking-[0.14em]">
                    Est. 2021
                  </span>
                </div>

                <div className="relative z-10 text-[#FAF8F5] space-y-0.5">
                  <div className="text-base font-extrabold tracking-tight">
                    Salted Caramel Pretzel
                  </div>
                  <div className="text-[11px] font-serif italic text-[#FAF8F5]/80">
                    Sweet, salty, crunchy
                  </div>
                </div>
              </Link>

              {/* Tile 5: Crisp White & Burgundy Box Fan Card */}
              <Link
                href="/box-builder"
                className="brand-bento-tile group relative flex-1 min-h-[210px] rounded-[22px] sm:rounded-[26px] bg-white border border-[#141414]/10 shadow-sm overflow-hidden p-6 flex flex-col justify-between text-[#141414] hover:border-[#6B1214]/40 transition-colors will-change-transform"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#6B1214]">
                      Box Deals
                    </div>
                    <div className="text-lg font-extrabold tracking-tight leading-snug text-[#141414]">
                      Up to 15% off
                    </div>
                  </div>
                  <span className="w-8 h-8 rounded-full bg-[#EFECE6] text-[#141414] flex items-center justify-center group-hover:bg-[#6B1214] group-hover:text-white transition-colors flex-shrink-0">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>

                {/* Editorial trio of cookie circles */}
                <div className="flex items-center -space-x-3 pt-2">
                  {[
                    { src: "/images/matcha-melt.jpg", alt: "Matcha melt" },
                    { src: "/images/triple-fudge.jpg", alt: "Triple fudge" },
                    { src: "/images/vegan-tahini.jpg", alt: "Vegan tahini" },
                  ].map((c) => (
                    <div
                      key={c.src}
                      className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border-[3px] border-[#FAF8F5] shadow-md bg-[#141414]"
                    >
                      <Image
                        src={c.src}
                        alt={c.alt}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                  <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full border-[3px] border-[#FAF8F5] bg-[#6B1214] text-white flex items-center justify-center text-[10px] font-extrabold tracking-wider shadow-md">
                    +44
                  </div>
                </div>
              </Link>
            </div>

            {/* COLUMN 3: Stacked Pair (Top Packaging Photo + Bottom SoHo Counter Card) */}
            <div className="flex flex-col gap-4 sm:gap-5">
              
              {/* Tile 6: Triple Fudge Couverture Visual */}
              <Link
                href="/products"
                className="brand-bento-tile group relative flex-1 min-h-[210px] rounded-[22px] sm:rounded-[26px] bg-[#141414] overflow-hidden p-5 flex flex-col justify-between border border-[#141414]/8 shadow-sm will-change-transform"
              >
                <div className="brand-bento-parallax absolute inset-0 will-change-transform">
                  <Image
                    src="/images/triple-fudge.jpg"
                    alt="70% Belgian dark couverture fudge cookie"
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover opacity-90"
                  />
                </div>
                <div className="absolute inset-0 bg-[#211011]/30 pointer-events-none" />

                <div className="relative z-10 m-auto text-center space-y-1.5">
                  <span className="inline-block px-4 py-1.5 rounded-full bg-[#FAF8F5] text-[#6B1214] text-[10px] font-extrabold uppercase tracking-[0.2em] shadow-md">
                    Real Dark Chocolate
                  </span>
                </div>
              </Link>

              {/* Tile 7: SoHo Bakehouse Flagship Card */}
              <Link
                href="/orders/track"
                className="brand-bento-tile group relative flex-1 min-h-[210px] rounded-[22px] sm:rounded-[26px] bg-[#EFECE6] overflow-hidden p-5 flex flex-col justify-between border border-[#141414]/8 shadow-sm will-change-transform"
              >
                <div className="brand-bento-parallax absolute inset-0 will-change-transform">
                  <Image
                    src="/images/vegan-tahini.jpg"
                    alt="SoHo bakehouse daily cookie counter"
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover opacity-90"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#211011]/90 via-[#211011]/30 to-transparent pointer-events-none" />

                <div className="relative z-10 mt-auto flex items-end justify-between gap-3 text-[#FAF8F5]">
                  <div className="space-y-0.5">
                    <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#FAF8F5]/70">
                      Visit Us
                    </div>
                    <div className="text-sm font-extrabold tracking-tight">
                      482 Broome St, NY
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#FAF8F5] text-[#211011] text-[10px] font-bold whitespace-nowrap">
                    Open Daily
                  </span>
                </div>
              </Link>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
