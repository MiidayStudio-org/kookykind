"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronLeft, ChevronRight } from "lucide-react";

const TESTIMONIALS = [
  {
    quote:
      "If you've never had a Kooky Kind cookie warm out of the box, you're missing out. Best dark chocolate center in town—you won't stop at one.",
    author: "Andrea A.",
  },
  {
    quote:
      "Ordered a 6-pack for Friday night and it didn't make it past 9pm. The edges actually crunch and the middle stays soft.",
    author: "Rohan M.",
  },
  {
    quote:
      "Finally a cookie that tastes like real browned butter and dark chocolate, not just sugar. Worth the stop every weekend.",
    author: "Priya S.",
  },
  {
    quote:
      "Brought a dozen to our studio and everyone asked where they came from before finishing the first bite.",
    author: "Daniel K.",
  },
];

export default function BestSellersSection() {
  const sectionRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const current = TESTIMONIALS[activeIdx];

  const handlePrev = () => {
    setActiveIdx((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".testi-heading", {
        y: 24,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
      });

      gsap.from(".testi-card-back", {
        rotation: 0,
        scale: 0.94,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".testi-stage",
          start: "top 82%",
          once: true,
        },
      });

      gsap.from(".testi-card-front", {
        y: 30,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".testi-stage",
          start: "top 82%",
          once: true,
        },
      });

      // Hand slides gently in from the left border on scroll
      gsap.fromTo(
        ".testi-hand",
        { x: -45, y: 12 },
        {
          x: 0,
          y: -8,
          ease: "none",
          scrollTrigger: {
            trigger: ".testi-stage",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        }
      );

      // 3-cookie stack lifts gently on scroll
      gsap.fromTo(
        ".testi-stack",
        { y: 26 },
        {
          y: -18,
          ease: "none",
          scrollTrigger: {
            trigger: ".testi-stage",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        }
      );
    }, sectionRef);

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="testimonials"
      className="relative w-full bg-[#FAF8F5] text-[#141414] py-20 sm:py-28 lg:py-32 overflow-hidden"
    >
      {/* Centered Heading — matched to site font & palette */}
      <div className="max-w-3xl mx-auto px-6 text-center space-y-4 mb-12 sm:mb-16">
        <div className="testi-heading inline-flex items-center justify-center gap-2.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#6B1214]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#6B1214]" />
          <span>Testimonials</span>
        </div>
        <h2 className="testi-heading font-sans font-extrabold text-[clamp(2.3rem,5vw,4.1rem)] leading-[1.03] tracking-[-0.035em] text-[#141414]">
          Happy Customers
          <br />
          <span className="font-serif italic font-normal text-[#6B1214] tracking-[-0.015em]">
            Enjoying Cookies
          </span>
        </h2>
      </div>

      {/* Main Layered Stage (edge-to-edge so hand exits cleanly off left edge!) */}
      <div className="testi-stage relative w-full py-6 sm:py-10">

        {/* Centered Tilted Double-Card */}
        <div className="relative max-w-[1060px] mx-auto px-5 sm:px-10">

          {/* Back Tilted Deep Burgundy Card */}
          <div
            aria-hidden="true"
            className="testi-card-back pointer-events-none absolute inset-x-5 sm:inset-x-10 inset-y-0 rounded-[28px] sm:rounded-[34px] bg-[#6B1214] -rotate-[2.8deg] origin-center will-change-transform"
          />

          {/* Front Warm Sand Card matching Navbar / About theme */}
          <div className="testi-card-front relative z-10 rounded-[28px] sm:rounded-[34px] bg-[#EFECE6] border border-[#141414]/8 rotate-[1.2deg] min-h-[260px] sm:min-h-[310px] lg:min-h-[330px] px-7 sm:px-16 md:px-40 lg:px-56 py-12 sm:py-16 flex flex-col items-center justify-center text-center shadow-[0_22px_50px_-24px_rgba(20,20,20,0.16)] will-change-transform">
            <div className="-rotate-[1.2deg] space-y-5 max-w-[460px]">
              <p className="font-sans text-sm sm:text-base lg:text-[18px] font-semibold leading-[1.5] tracking-[-0.01em] text-[#141414]">
                &ldquo;{current.quote}&rdquo;
              </p>
              <div className="font-sans text-xs sm:text-sm font-extrabold uppercase tracking-[0.18em] text-[#6B1214]">
                {current.author}
              </div>
            </div>
          </div>

          {/* Right Overlapping 3-Cookie Stack Cutout */}
          <div className="testi-stack pointer-events-none hidden md:block absolute -right-4 lg:-right-12 -bottom-10 lg:-bottom-14 z-20 w-[210px] lg:w-[275px] aspect-[810/850] will-change-transform">
            <Image
              src="/images/testimonial-cookie-stack.png"
              alt="Stack of three assorted Kooky Kind cookies"
              fill
              sizes="280px"
              className="object-contain object-bottom drop-shadow-[0_22px_28px_rgba(32,16,12,0.22)]"
            />
          </div>
        </div>

        {/* Left Overlapping Hand Holding Cookie Cutout (flush to left edge!) */}
        <div className="testi-hand pointer-events-none hidden md:block absolute left-0 top-1/2 -translate-y-[44%] z-20 w-[250px] lg:w-[340px] xl:w-[380px] aspect-[889/642] will-change-transform">
          <Image
            src="/images/testimonial-hand-cookie.png"
            alt="Hand holding a thick dark chocolate chunk cookie"
            fill
            sizes="(max-width: 1280px) 340px, 390px"
            className="object-contain object-left drop-shadow-[0_18px_24px_rgba(32,16,12,0.18)]"
          />
        </div>

      </div>

      {/* Mobile Compact Cutout Row */}
      <div className="md:hidden flex items-center justify-between gap-4 max-w-sm mx-auto px-6 pt-2">
        <div className="relative w-32 aspect-[889/642]">
          <Image
            src="/images/testimonial-hand-cookie.png"
            alt="Hand holding a cookie"
            fill
            sizes="140px"
            className="object-contain object-left"
          />
        </div>
        <div className="relative w-28 aspect-[810/850]">
          <Image
            src="/images/testimonial-cookie-stack.png"
            alt="Stack of three cookies"
            fill
            sizes="120px"
            className="object-contain object-bottom"
          />
        </div>
      </div>

      {/* Minimal Testimonial Switcher */}
      <div className="relative z-30 flex items-center justify-center gap-4 pt-8 sm:pt-12">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous testimonial"
          className="w-9 h-9 rounded-full border border-[#141414]/18 hover:border-[#6B1214] hover:bg-[#6B1214] text-[#141414] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2">
          {TESTIMONIALS.map((t, idx) => (
            <button
              key={t.author}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`Read testimonial from ${t.author}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === activeIdx
                  ? "w-6 bg-[#6B1214]"
                  : "w-1.5 bg-[#141414]/20 hover:bg-[#141414]/45"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next testimonial"
          className="w-9 h-9 rounded-full border border-[#141414]/18 hover:border-[#6B1214] hover:bg-[#6B1214] text-[#141414] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
