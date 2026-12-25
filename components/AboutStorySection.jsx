"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight } from "lucide-react";

const MANIFESTO_WORDS = [
  { text: "Good" },
  { text: "butter," },
  { text: "real", accent: true },
  { text: "chocolate,", accent: true },
  { text: "and" },
  { text: "thick" },
  { text: "cookies" },
  { text: "baked", accent: true, italic: true },
  { text: "right.", accent: true, italic: true },
  { text: "We" },
  { text: "rest" },
  { text: "every" },
  { text: "batch" },
  { text: "for" },
  { text: "forty-eight" },
  { text: "hours," },
  { text: "chop" },
  { text: "real" },
  { text: "dark" },
  { text: "chocolate" },
  { text: "bars," },
  { text: "and" },
  { text: "pull" },
  { text: "small" },
  { text: "trays" },
  { text: "hot" },
  { text: "from" },
  { text: "the" },
  { text: "oven." },
];

const STATS = [
  { value: 47, suffix: "+", label: "Cookie recipes tested" },
  { value: 48, suffix: "h", label: "Cold dough rest" },
  { value: 45, suffix: "m", label: "Fresh trays out" },
];

const LEDGER_ROWS = [
  {
    num: "01",
    title: "Baked every hour",
    desc: "Small trays go in all day so your box never sits on a shelf.",
    href: "/products",
  },
  {
    num: "02",
    title: "Gooey centers",
    desc: "Chopped dark chocolate bars—no waxy chips, no shortcuts.",
    href: "/products/molten-choc-cookie",
  },
  {
    num: "03",
    title: "Real ingredients",
    desc: "Browned butter, flour, flaky salt, and nothing fake.",
    href: "/box-builder",
  },
];

const MARQUEE_ITEMS = [
  "48-Hour Dough",
  "Browned Butter",
  "Chopped Dark Chocolate",
  "Baked Every Hour",
  "Flaky Sea Salt",
  "SoHo, NY",
];

export default function AboutStorySection() {
  const sectionRef = useRef(null);
  const statRefs = useRef([]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Top editorial hairline draw
      gsap.from(".aw-about-rule", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 1.0,
        ease: "power4.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".aw-about-eyebrow", {
        y: 12,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
      });

      // Signature Awwwards scroll-scrub word-by-word illumination
      const words = gsap.utils.toArray(".aw-manifesto-word", sectionRef.current);
      gsap.fromTo(
        words,
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: ".aw-manifesto",
            start: "top 82%",
            end: "bottom 48%",
            scrub: 0.35,
          },
        }
      );

      // Magazine spread curtain reveals
      gsap.from(".aw-spread-card", {
        clipPath: "inset(10% 0% 0% 0% round 24px)",
        opacity: 0,
        duration: 1.05,
        stagger: 0.15,
        ease: "power4.out",
        scrollTrigger: {
          trigger: ".aw-spread",
          start: "top 82%",
          once: true,
        },
      });

      // Inner-frame opposing scroll parallax
      gsap.fromTo(
        ".aw-img-primary",
        { yPercent: -6, scale: 1.12 },
        {
          yPercent: 6,
          scale: 1.04,
          ease: "none",
          scrollTrigger: {
            trigger: ".aw-spread",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        ".aw-img-secondary",
        { yPercent: 6, scale: 1.1 },
        {
          yPercent: -6,
          scale: 1.02,
          ease: "none",
          scrollTrigger: {
            trigger: ".aw-spread",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        ".aw-right-col-drift",
        { y: 24 },
        {
          y: -18,
          ease: "none",
          scrollTrigger: {
            trigger: ".aw-spread",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );

      // Stats count-up
      statRefs.current.forEach((el, idx) => {
        if (!el) return;
        const target = STATS[idx];
        const counter = { val: 0 };
        gsap.to(counter, {
          val: target.value,
          duration: 1.35,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${Math.round(counter.val)}${target.suffix}`;
          },
        });
      });

      // Spec ledger rows stagger
      gsap.from(".aw-ledger-row", {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".aw-ledger",
          start: "top 86%",
          once: true,
        },
      });
    }, sectionRef);

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative w-full bg-[#FAF8F5] text-[#141414] pt-20 sm:pt-28 pb-12 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-20 sm:space-y-24">

        {/* 1. TOP META BAR */}
        <div className="space-y-5">
          <div className="aw-about-rule h-px w-full bg-[#141414]/15 origin-left" />
          <div className="flex flex-wrap items-center justify-between gap-4 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#141414]/55">
            <span className="aw-about-eyebrow inline-flex items-center gap-2.5 text-[#6B1214]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6B1214]" />
              <span>01 — About Us</span>
            </span>
            <span className="aw-about-eyebrow">
              482 Broome St · SoHo, NY
            </span>
          </div>
        </div>

        {/* 2. SCROLL-ILLUMINATED MONUMENTAL MANIFESTO */}
        <div className="aw-manifesto max-w-6xl">
          <h2 className="text-[clamp(1.95rem,4.5vw,4.1rem)] font-extrabold leading-[1.09] tracking-[-0.032em] text-[#141414]">
            {MANIFESTO_WORDS.map((word, idx) => (
              <span
                key={idx}
                className={`aw-manifesto-word inline-block mr-[0.25em] will-change-[opacity] ${
                  word.accent ? "text-[#6B1214]" : "text-[#141414]"
                } ${word.italic ? "font-serif italic font-normal tracking-[-0.01em]" : ""}`}
              >
                {word.text}
              </span>
            ))}
          </h2>
        </div>

        {/* 3. ASYMMETRIC MAGAZINE PHOTO SPREAD + STATS LEDGER */}
        <div className="aw-spread grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          
          {/* Left 7 Cols: Wide Hero Editorial Photo + Figure Caption */}
          <figure className="lg:col-span-7 space-y-3.5">
            <div className="aw-spread-card relative aspect-[16/11] w-full rounded-[24px] overflow-hidden bg-[#141414] shadow-[0_28px_65px_-24px_rgba(20,20,20,0.28)]">
              <div className="aw-img-primary absolute inset-0 will-change-transform">
                <Image
                  src="/images/hero-molten.jpg"
                  alt="Dark chocolate cookie broken open fresh from the oven"
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover object-center"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/40 via-transparent to-transparent pointer-events-none" />
              <div className="absolute top-5 left-5 px-3 py-1.5 rounded-full bg-[#FAF8F5]/92 backdrop-blur-sm text-[10px] font-bold uppercase tracking-[0.18em] text-[#6B1214]">
                Rested 48 Hours
              </div>
            </div>

            <figcaption className="flex items-center justify-between text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-[#141414]/50 px-1">
              <span>Fig. 01 — Dark chocolate chunk</span>
              <span>Since 2021</span>
            </figcaption>
          </figure>

          {/* Right 5 Cols: Counter-Drifting Inset Photo + Hairline Stats Ledger + CTAs */}
          <div className="aw-right-col-drift lg:col-span-5 space-y-8 will-change-transform">
            <figure className="space-y-3">
              <div className="aw-spread-card relative aspect-[4/3] w-full rounded-[20px] overflow-hidden bg-[#141414] shadow-[0_20px_50px_-22px_rgba(20,20,20,0.25)]">
                <div className="aw-img-secondary absolute inset-0 will-change-transform">
                  <Image
                    src="/images/bakehouse-batch.jpg"
                    alt="Fresh trays of cookies cooling in the bakery"
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover object-center"
                  />
                </div>
              </div>
              <figcaption className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#141414]/50 px-1">
                Fig. 02 — Morning bakehouse tray
              </figcaption>
            </figure>

            {/* Hairline Stats Ledger */}
            <div className="divide-y divide-[#141414]/12 border-y border-[#141414]/12">
              {STATS.map((stat, idx) => (
                <div
                  key={stat.label}
                  className="py-4 flex items-baseline justify-between gap-4"
                >
                  <span
                    ref={(el) => {
                      statRefs.current[idx] = el;
                    }}
                    className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141414] tabular-nums leading-none"
                  >
                    {stat.value}
                    {stat.suffix}
                  </span>
                  <span className="text-xs font-medium text-[#141414]/60 text-right">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/products"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#6B1214] hover:bg-[#84181B] text-white text-xs sm:text-sm font-bold transition-colors"
              >
                <span>Shop cookies</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/box-builder"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-[#EFECE6] hover:bg-[#141414] hover:text-white text-[#141414] text-xs sm:text-sm font-bold transition-colors"
              >
                <span>Build a box</span>
              </Link>
            </div>
          </div>

        </div>

        {/* 4. ARCHITECTURAL HAIRLINE LEDGER (replaces generic boxed cards) */}
        <div className="aw-ledger border-t border-[#141414]/15">
          {LEDGER_ROWS.map((row) => (
            <Link
              key={row.num}
              href={row.href}
              className="aw-ledger-row group relative grid grid-cols-1 md:grid-cols-12 items-baseline md:items-center gap-3 md:gap-6 py-7 sm:py-8 px-2 border-b border-[#141414]/15 hover:bg-[#EFECE6]/55 transition-colors will-change-transform"
            >
              <span className="md:col-span-2 text-xs font-bold tracking-[0.2em] text-[#141414]/40 group-hover:text-[#6B1214] transition-colors">
                {row.num}
              </span>
              <h3 className="md:col-span-4 text-xl sm:text-2xl font-extrabold tracking-tight text-[#141414] group-hover:text-[#6B1214] transition-colors">
                {row.title}
              </h3>
              <p className="md:col-span-5 text-xs sm:text-sm text-[#141414]/65 leading-relaxed">
                {row.desc}
              </p>
              <span className="md:col-span-1 hidden md:flex justify-end">
                <span className="w-9 h-9 rounded-full border border-[#141414]/15 group-hover:border-[#6B1214] group-hover:bg-[#6B1214] text-[#141414] group-hover:text-white flex items-center justify-center transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </span>
            </Link>
          ))}
        </div>

      </div>

      {/* 5. FULL-BLEED ENDLESS EDITORIAL MARQUEE */}
      <div className="mt-20 sm:mt-24 border-y border-[#141414]/12 py-4 overflow-hidden select-none">
        <div className="kooky-marquee-track flex w-max">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-10 pr-10">
              {MARQUEE_ITEMS.map((item) => (
                <span
                  key={`${dup}-${item}`}
                  className="inline-flex items-center gap-10 text-[11px] sm:text-xs font-bold uppercase tracking-[0.26em] text-[#141414]/65 whitespace-nowrap"
                >
                  <span>{item}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6B1214]" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
