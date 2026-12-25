"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUp, Check } from "lucide-react";
import { useSmoothScroll } from "@/components/SmoothScroll";

export default function KookyFooter({ topBg = "bg-[#FAF8F5]" }) {
  const footerRef = useRef(null);
  const { scrollTo } = useSmoothScroll();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".footer-reveal", {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top 90%",
          once: true,
        },
      });

      gsap.from(".footer-monument-word", {
        yPercent: 55,
        opacity: 0,
        duration: 1.05,
        ease: "power4.out",
        scrollTrigger: {
          trigger: ".footer-monument-wrap",
          start: "top 96%",
          once: true,
        },
      });
    }, footerRef);

    return () => mm.revert();
  }, []);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "footer" }),
      });
      if (res.ok) {
        setStatus("done");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  const scrollToTop = () => {
    scrollTo(0);
  };

  return (
    <div className={`w-full ${topBg} pt-6 sm:pt-10`}>
      <footer
        ref={footerRef}
        className="relative w-full bg-[#141414] text-[#FAF8F5] rounded-t-[28px] sm:rounded-t-[40px] pt-14 sm:pt-20 pb-8 sm:pb-10 overflow-hidden"
      >
        {/* Subtle burgundy ambient corner glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-28 w-[360px] h-[360px] rounded-full bg-[#6B1214]/30 blur-3xl"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 space-y-14 sm:space-y-18">
          
          {/* Top Row: Newsletter + Links */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
            
            {/* Left 5 Cols: First Batch Club */}
            <div className="footer-reveal lg:col-span-5 space-y-5 will-change-transform">
              <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#FAF8F5]/60">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B92D32]" />
                <span>Cookie Club</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-[1.12] text-[#FAF8F5]">
                Get 10% off your{" "}
                <span className="font-serif italic font-normal text-[#FAF8F5]/90">
                  first box.
                </span>
              </h2>

              <p className="text-xs sm:text-sm text-[#FAF8F5]/55 max-w-sm leading-relaxed">
                New weekend flavors and restock alerts—only when something good comes out of the oven.
              </p>

              <form
                onSubmit={handleSubscribe}
                className="flex items-center gap-2 max-w-md bg-white/[0.06] border border-white/15 focus-within:border-white/40 rounded-full p-1.5 transition-colors"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === "error") setStatus("idle");
                  }}
                  placeholder="Enter your email"
                  className="w-full px-4 py-2 text-xs sm:text-sm bg-transparent text-[#FAF8F5] placeholder:text-[#FAF8F5]/40 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="px-5 py-2.5 rounded-full bg-[#6B1214] hover:bg-[#84181B] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors flex-shrink-0 cursor-pointer"
                >
                  {status === "done" ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Joined</span>
                    </>
                  ) : (
                    <>
                      <span>{status === "loading" ? "..." : "Join"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>

              {status === "error" && (
                <p className="text-[11px] font-medium text-[#E07A7C]">
                  Couldn&apos;t save that email—try again in a moment.
                </p>
              )}
              {status === "done" && (
                <p className="text-[11px] font-medium text-[#FAF8F5]/75">
                  You&apos;re in. Check your inbox for code <span className="font-bold text-white">KOOKY10</span>.
                </p>
              )}
            </div>

            {/* Right 7 Cols: 3 Clean Link Columns */}
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 sm:gap-10 lg:pl-10">
              
              {/* Shop */}
              <div className="footer-reveal space-y-4 will-change-transform">
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FAF8F5]/45">
                  Shop
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm font-medium text-[#FAF8F5]/80">
                  <li>
                    <Link href="/products" className="hover:text-white transition-colors">
                      All Cookies
                    </Link>
                  </li>
                  <li>
                    <Link href="/box-builder" className="hover:text-white transition-colors">
                      Box Builder
                    </Link>
                  </li>
                  <li>
                    <Link href="/orders/track" className="hover:text-white transition-colors">
                      Track Order
                    </Link>
                  </li>
                  <li>
                    <Link href="/checkout" className="hover:text-white transition-colors">
                      Checkout
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Account */}
              <div className="footer-reveal space-y-4 will-change-transform">
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FAF8F5]/45">
                  Account
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm font-medium text-[#FAF8F5]/80">
                  <li>
                    <Link href="/account" className="hover:text-white transition-colors">
                      Profile &amp; Orders
                    </Link>
                  </li>
                  <li>
                    <Link href="/login" className="hover:text-white transition-colors">
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link href="/register" className="hover:text-white transition-colors">
                      Create Account
                    </Link>
                  </li>
                  <li>
                    <Link href="/admin" className="hover:text-white transition-colors">
                      Admin
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Visit */}
              <div className="footer-reveal col-span-2 sm:col-span-1 space-y-4 will-change-transform">
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FAF8F5]/45">
                  Visit
                </div>
                <div className="space-y-2.5 text-xs sm:text-sm text-[#FAF8F5]/75 leading-relaxed">
                  <p>
                    482 Broome St
                    <br />
                    SoHo, NY 10013
                  </p>
                  <p className="text-[#FAF8F5]/55">Open daily · 9am – 9pm</p>
                  <a
                    href="mailto:hello@kookykind.com"
                    className="block hover:text-white transition-colors"
                  >
                    hello@kookykind.com
                  </a>
                </div>
              </div>

            </div>
          </div>

          {/* Monumental Edge-to-Edge Wordmark */}
          <div className="footer-monument-wrap pt-6 border-t border-white/10 overflow-hidden select-none">
            <div className="footer-monument-word flex items-baseline justify-center font-sans font-extrabold uppercase text-[#FAF8F5] leading-[0.84] tracking-[-0.055em] text-[clamp(3.1rem,14.2vw,12.2rem)] whitespace-nowrap will-change-transform">
              <span>KOOKY KIND</span>
              <span className="text-[#B92D32] text-[0.28em] font-bold tracking-normal ml-1 self-start mt-[0.22em]">
                ®
              </span>
            </div>
          </div>

          {/* Bottom Hairline Legal Bar */}
          <div className="footer-reveal pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-medium text-[#FAF8F5]/50 will-change-transform">
            <div>&copy; {new Date().getFullYear()} Kooky Kind</div>
            <div className="hidden sm:block">Baked thick. Served warm.</div>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 text-[#FAF8F5]/75 hover:text-white transition-colors cursor-pointer"
            >
              <span>Back to top</span>
              <span className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center">
                <ArrowUp className="w-3 h-3" />
              </span>
            </button>
          </div>

        </div>
      </footer>
    </div>
  );
}
