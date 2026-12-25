"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function GoodStuffSection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".press-reveal", {
        y: 22,
        opacity: 0,
        duration: 0.8,
        stagger: 0.09,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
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
      id="press"
      className="w-full bg-[#FAF8F5] text-[#141414] py-14 sm:py-20"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        {/* Open-Canvas Press Wordmarks — Zero Box Clutter */}
        <div className="border-y border-[#141414]/12 py-12 sm:py-16 space-y-10 text-center">
          <div className="press-reveal text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.26em] text-[#6B1214]">
            As Seen In
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-between gap-x-10 sm:gap-x-16 gap-y-6 max-w-5xl mx-auto">
            <span className="press-reveal font-sans font-extrabold text-2xl sm:text-3xl lg:text-4xl tracking-[-0.04em] text-[#141414]/85">
              EATER
            </span>
            <span className="press-reveal font-serif italic text-2xl sm:text-3xl lg:text-4xl tracking-[-0.01em] text-[#141414]/85">
              Bon Appétit
            </span>
            <span className="press-reveal font-sans font-bold text-xl sm:text-2xl lg:text-3xl tracking-[0.18em] uppercase text-[#141414]/80">
              TimeOut
            </span>
            <span className="press-reveal font-serif font-normal text-2xl sm:text-3xl lg:text-4xl tracking-[0.14em] uppercase text-[#141414]/85">
              Vogue
            </span>
          </div>

          <p className="press-reveal text-xs sm:text-sm text-[#141414]/55 max-w-md mx-auto">
            Real chocolate, organic eggs, brown butter, and zero preservatives.
          </p>
        </div>
      </div>
    </section>
  );
}
