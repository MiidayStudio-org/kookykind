"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";

export default function JournalSection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".cta-open-reveal", {
        y: 30,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
      });

      gsap.from(".cta-stamp-wrap", {
        scale: 0.88,
        opacity: 0,
        duration: 1.0,
        ease: "expo.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
      });

      // Scroll-scrub rotation on circular editorial text ring
      gsap.to(".cta-stamp-ring", {
        rotation: 95,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      // Gentle opposing scale/drift on the round cookie plate
      gsap.fromTo(
        ".cta-stamp-photo",
        { scale: 1.12, yPercent: -5 },
        {
          scale: 1.02,
          yPercent: 5,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="journal"
      className="relative w-full bg-[#FAF8F5] text-[#141414] py-20 sm:py-28 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        {/* Open-Canvas Sculptural Finale Split — Zero Box! */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-10 items-center">
          
          {/* Left 7 Cols: Oversized Display Statement */}
          <div className="lg:col-span-7 space-y-7">
            <div className="cta-open-reveal inline-flex items-center gap-2.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#6B1214]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6B1214]" />
              <span>04 — Ready to Eat</span>
            </div>

            <h2 className="cta-open-reveal text-[clamp(2.8rem,6.5vw,5.6rem)] font-extrabold leading-[0.96] tracking-[-0.04em] text-[#141414]">
              Build your own
              <br />
              <span className="font-serif italic font-normal text-[#6B1214] tracking-[-0.015em]">
                cookie box.
              </span>
            </h2>

            <p className="cta-open-reveal text-sm sm:text-base text-[#141414]/65 max-w-md leading-relaxed">
              Grab 4, 6, 9, or 12 cookies for a gift, a party, or just because. Packed warm from the tray.
            </p>

            <div className="cta-open-reveal pt-2 flex flex-wrap items-center gap-6">
              <Link
                href="/box-builder"
                className="inline-flex items-center gap-2.5 px-7 py-4 rounded-full bg-[#6B1214] hover:bg-[#84181B] text-white text-xs sm:text-sm font-bold transition-colors shadow-sm"
              >
                <span>Build a box</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/orders/track"
                className="text-xs sm:text-sm font-bold text-[#141414] border-b border-[#141414]/35 hover:border-[#6B1214] hover:text-[#6B1214] pb-0.5 transition-colors"
              >
                Track an order
              </Link>
            </div>
          </div>

          {/* Right 5 Cols: Sculptural Circular Cookie Plate + Rotating Scroll Ring */}
          <div className="cta-stamp-wrap lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-[290px] h-[290px] sm:w-[370px] sm:h-[370px] lg:w-[410px] lg:h-[410px] flex items-center justify-center">
              {/* Rotating circular SVG text stamp */}
              <svg
                viewBox="0 0 320 320"
                aria-hidden="true"
                className="cta-stamp-ring pointer-events-none absolute inset-0 w-full h-full will-change-transform"
              >
                <defs>
                  <path
                    id="kookyStampCircle"
                    d="M 160,160 m -142,0 a 142,142 0 1,1 284,0 a 142,142 0 1,1 -284,0"
                  />
                </defs>
                <text
                  fill="#141414"
                  fillOpacity="0.62"
                  style={{
                    fontFamily: "var(--font-sans), sans-serif",
                    fontSize: "10.5px",
                    fontWeight: 700,
                    letterSpacing: "0.26em",
                  }}
                >
                  <textPath href="#kookyStampCircle" startOffset="0%">
                    BAKED THICK · SERVED WARM · SOHO, NY · 48-HR DOUGH ·
                  </textPath>
                </text>
              </svg>

              {/* Inner circular photography cutout */}
              <Link
                href="/box-builder"
                aria-label="Open Custom Box Builder"
                className="relative block w-[74%] h-[74%] rounded-full overflow-hidden bg-[#141414] shadow-[0_32px_70px_-18px_rgba(20,20,20,0.32)]"
              >
                <div className="cta-stamp-photo absolute inset-0 will-change-transform">
                  <Image
                    src="/images/bakehouse-batch.jpg"
                    alt="Warm custom cookie box ready to close"
                    fill
                    sizes="(max-width: 640px) 220px, 310px"
                    className="object-cover"
                  />
                </div>
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
