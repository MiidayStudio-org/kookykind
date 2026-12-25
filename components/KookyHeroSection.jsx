"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ChevronDown, ExternalLink, Play, Volume2, VolumeX } from "lucide-react";
import { useSmoothScroll } from "@/components/SmoothScroll";

// Swap this single ID to use your own brand reel on YouTube
const YOUTUBE_VIDEO_ID = "yaWyFzwf-98";
const YOUTUBE_EMBED_URL = `https://www.youtube.com/embed/${YOUTUBE_VIDEO_ID}?autoplay=1&mute=1&loop=1&playlist=${YOUTUBE_VIDEO_ID}&controls=0&rel=0&modestbranding=1&playsinline=1&enablejsapi=1&iv_load_policy=3`;
const YOUTUBE_WATCH_URL = `https://www.youtube.com/watch?v=${YOUTUBE_VIDEO_ID}`;

const FLOATING_CRUMBS = [
  { src: "/images/hero-crumb-1.png", className: "top-[18%] left-[19%] w-7 sm:w-10 -rotate-12", speedY: -55, speedX: -28 },
  { src: "/images/hero-crumb-2.png", className: "top-[14%] right-[25%] w-6 sm:w-9 rotate-12", speedY: -65, speedX: 24 },
  { src: "/images/hero-crumb-3.png", className: "top-[31%] left-[12%] w-5 sm:w-7 rotate-45 opacity-95", speedY: -35, speedX: -36 },
  { src: "/images/hero-crumb-4.png", className: "top-[28%] right-[16%] w-5 sm:w-7 -rotate-45 opacity-95", speedY: -40, speedX: 32 },
  { src: "/images/hero-crumb-3.png", className: "bottom-[26%] left-[21%] w-6 sm:w-8 -rotate-12", speedY: 36, speedX: -26 },
  { src: "/images/hero-crumb-1.png", className: "bottom-[23%] right-[20%] w-6 sm:w-9 rotate-[28deg]", speedY: 42, speedX: 28 },
];

export default function KookyHeroSection() {
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const thumbRef = useRef(null);
  const iframeRef = useRef(null);
  const scrollTriggerRef = useRef(null);
  const { scrollTo } = useSmoothScroll();
  const [isMuted, setIsMuted] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({
        event: "command",
        func: nextMuted ? "mute" : "unMute",
        args: [],
      }),
      "*"
    );
  };

  const scrollToVideoStage = () => {
    const st = scrollTriggerRef.current;
    if (!st) return;
    const targetScroll = st.start + (st.end - st.start) * 0.72;
    scrollTo(targetScroll);
  };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    const getStartTransform = () => {
      const stage = stageRef.current;
      const thumb = thumbRef.current;
      if (!stage || !thumb || !stage.offsetWidth || !thumb.offsetWidth) {
        return { x: 0, y: 0, scale: 0.2, radius: 56 };
      }

      const scale = thumb.offsetWidth / stage.offsetWidth;
      const stageCenterX = stage.offsetLeft + stage.offsetWidth / 2;
      const stageCenterY = stage.offsetTop + stage.offsetHeight / 2;
      const thumbCenterX = thumb.offsetLeft + thumb.offsetWidth / 2;
      const thumbCenterY = thumb.offsetTop + thumb.offsetHeight / 2;

      return {
        x: thumbCenterX - stageCenterX,
        y: thumbCenterY - stageCenterY,
        scale,
        radius: Math.round(12 / scale),
      };
    };

    const getNavOffset = () => {
      const nav = document.querySelector("header");
      return nav ? Math.round(nav.getBoundingClientRect().height) : 68;
    };

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // 1. Hero mount entrance
      const entrance = gsap.timeline({ defaults: { ease: "power4.out" } });

      entrance
        .from(".poster-quote", {
          y: 16,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
        })
        .from(
          ".poster-number",
          {
            x: 20,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
          },
          0.08
        )
        .from(
          ".poster-cookies-word",
          {
            yPercent: 32,
            opacity: 0,
            duration: 1.0,
          },
          0.06
        )
        .from(
          ".poster-cookie-in",
          {
            y: 36,
            scale: 0.94,
            opacity: 0,
            duration: 1.1,
            ease: "expo.out",
          },
          0.14
        )
        .from(
          ".poster-crumb-el",
          {
            scale: 0.4,
            opacity: 0,
            duration: 0.85,
            stagger: 0.05,
            ease: "back.out(1.6)",
          },
          0.26
        )
        .from(
          ".poster-scroll-cue",
          {
            y: 16,
            opacity: 0,
            duration: 0.7,
            ease: "power3.out",
          },
          0.34
        );

      // Keep stage parked invisibly at exact thumb coords until scroll starts
      // so the crisp SSR thumbnail + normal play icon appear with zero flash
      gsap.set(stageRef.current, {
        x: () => getStartTransform().x,
        y: () => getStartTransform().y,
        scale: () => getStartTransform().scale,
        borderRadius: () => `${getStartTransform().radius}px`,
        opacity: 0,
      });

      // 2. Pinned cinema zoom timeline (pinned right below sticky Navbar!)
      const cinemaTl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: () => `top ${getNavOffset()}px`,
          end: "+=1350",
          pin: true,
          pinSpacing: true,
          scrub: 0.55,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setIsExpanded(self.progress >= 0.42);
          },
        },
      });

      scrollTriggerRef.current = cinemaTl.scrollTrigger;

      // Dim & soften hero art as the cinema frame rises
      cinemaTl
        .to(
          ".poster-hero-stage",
          {
            opacity: 0.08,
            scale: 0.96,
            ease: "power2.inOut",
            duration: 0.52,
          },
          0
        )
        .to(
          ".poster-scroll-cue",
          {
            opacity: 0,
            y: 14,
            ease: "power1.out",
            duration: 0.16,
          },
          0
        )
        .to(
          ".poster-cookies-scroll",
          {
            y: 24,
            scale: 1.05,
            ease: "none",
            duration: 0.65,
          },
          0
        )
        .to(
          ".poster-cookie-scroll",
          {
            y: -40,
            scale: 1.05,
            ease: "none",
            duration: 0.65,
          },
          0
        )
        .to(
          ".poster-shadow-scroll",
          {
            scaleX: 0.8,
            opacity: 0,
            ease: "none",
            duration: 0.4,
          },
          0
        );

      // Scatter crumbs gently outward on scroll
      const crumbEls = gsap.utils.toArray(".poster-crumb-scroll", containerRef.current);
      crumbEls.forEach((el, idx) => {
        const cfg = FLOATING_CRUMBS[idx];
        if (!cfg) return;
        cinemaTl.to(
          el,
          {
            y: cfg.speedY,
            x: cfg.speedX,
            ease: "none",
            duration: 0.55,
          },
          0
        );
      });

      // Cross-fade crisp corner thumbnail out & reveal GPU-scaled YouTube cinema stage
      cinemaTl
        .to(
          thumbRef.current,
          {
            opacity: 0,
            ease: "power1.out",
            duration: 0.1,
          },
          0.02
        )
        .to(
          stageRef.current,
          {
            opacity: 1,
            duration: 0.06,
            ease: "none",
          },
          0
        )
        .fromTo(
          stageRef.current,
          {
            x: () => getStartTransform().x,
            y: () => getStartTransform().y,
            scale: () => getStartTransform().scale,
            borderRadius: () => `${getStartTransform().radius}px`,
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            borderRadius: "20px",
            ease: "power2.inOut",
            duration: 0.68,
          },
          0
        )
        .fromTo(
          ".cinema-controls-bar",
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, ease: "power2.out", duration: 0.18 },
          0.54
        )
        // Hold full cinema frame comfortably before unpinning to About section
        .to({}, { duration: 0.32 });

      // Bounce dot in scroll cue
      gsap.to(".scroll-mouse-dot", {
        y: 7,
        opacity: 0.25,
        duration: 1.25,
        repeat: -1,
        ease: "power1.inOut",
      });

      // Recalculate downstream section triggers after hero pin spacer is inserted
      ScrollTrigger.refresh();
    }, containerRef);

    return () => {
      scrollTriggerRef.current = null;
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={containerRef}
      id="hero"
      className="relative w-full h-[calc(100svh-68px)] min-h-[560px] bg-[#FAF8F5] text-[#141414] overflow-hidden"
    >
      {/* HERO ARTWORK LAYER */}
      <div className="poster-hero-stage absolute inset-0 origin-center will-change-transform">
        {/* 1. LEFT QUOTE BLOCK */}
        <div className="pointer-events-none absolute top-[10%] sm:top-[12%] left-6 sm:left-10 lg:left-12 z-20 max-w-[215px] sm:max-w-[270px] lg:max-w-[300px]">
          <div className="poster-quote space-y-2.5">
            <div className="text-xl font-black leading-none text-[#141414]">&ldquo;</div>
            <p className="text-[11px] sm:text-[13px] lg:text-[14px] font-extrabold uppercase leading-[1.3] tracking-[-0.015em] text-[#141414]">
              A few of these follow the recipe. The rest happened by accident.
            </p>
            <div className="text-[10px] sm:text-[11px] font-medium text-[#141414]/55 pt-0.5">
              Kooky Kind
            </div>
          </div>
        </div>

        {/* 2. RIGHT ITALIC DIAGONAL-HATCHED "47" */}
        <div className="pointer-events-none absolute top-[17%] sm:top-[18%] right-6 sm:right-10 lg:right-14 z-20">
          <div className="poster-number w-[96px] h-[72px] sm:w-[136px] sm:h-[100px] lg:w-[168px] lg:h-[124px]">
            <svg
              viewBox="0 0 190 130"
              className="w-full h-full overflow-visible"
              role="img"
              aria-label="47 small-batch recipes"
            >
              <defs>
                <pattern
                  id="kookyDiagonalHatch"
                  width="6"
                  height="6"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(42)"
                >
                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="6"
                    stroke="#141414"
                    strokeWidth="1.9"
                  />
                </pattern>
              </defs>
              <g transform="skewX(-12)">
                <text
                  x="188"
                  y="112"
                  textAnchor="end"
                  fill="url(#kookyDiagonalHatch)"
                  style={{
                    fontFamily: "var(--font-sans), sans-serif",
                    fontWeight: 800,
                    fontSize: "136px",
                    letterSpacing: "-0.055em",
                  }}
                >
                  47
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* 3. GIANT FULL-WIDTH DEEP BURGUNDY "COOKIES" */}
        <div className="poster-cookies-scroll pointer-events-none absolute inset-x-0 top-[48%] -translate-y-1/2 z-10 px-2 sm:px-4 lg:px-6 text-center select-none will-change-transform">
          <h1 className="poster-cookies-word font-sans font-extrabold uppercase text-[#6B1214] leading-[0.82] tracking-[-0.045em] text-[clamp(4.2rem,21vw,19.8rem)] whitespace-nowrap">
            COOKIES
          </h1>
        </div>

        {/* 4. AIRBORNE REAL COOKIE CRUMBS */}
        <div className="pointer-events-none absolute inset-0 z-20 hidden sm:block">
          {FLOATING_CRUMBS.map((crumb, idx) => (
            <div
              key={idx}
              className={`poster-crumb-scroll absolute ${crumb.className} will-change-transform`}
            >
              <div className="poster-crumb-el relative aspect-square">
                <Image
                  src={crumb.src}
                  alt=""
                  aria-hidden="true"
                  fill
                  sizes="48px"
                  className="object-contain drop-shadow-[0_10px_14px_rgba(20,20,20,0.16)]"
                />
              </div>
            </div>
          ))}
        </div>

        {/* 5. CENTER FLOATING CRACKED MOLTEN COOKIE (NO PLAY BUTTON, NO HOVER POP-UP) */}
        <div className="poster-cookie-scroll pointer-events-none absolute left-1/2 top-[50%] -translate-x-1/2 -translate-y-1/2 z-20 will-change-transform">
          <div className="poster-cookie-in relative w-[300px] sm:w-[460px] md:w-[540px] lg:w-[min(620px,54vw)] xl:w-[min(670px,56vw)] aspect-[1071/680]">
            <Image
              src="/images/hero-molten-split.png"
              alt="Cracked molten Belgian chocolate chunk cookie with gooey chocolate pull"
              fill
              priority
              sizes="(max-width: 640px) 310px, (max-width: 1024px) 550px, 680px"
              className="object-contain object-center"
            />
          </div>
        </div>

        {/* Soft ambient floor shadow beneath the floating cookie */}
        <div
          aria-hidden="true"
          className="poster-shadow-scroll pointer-events-none absolute left-1/2 bottom-[14%] sm:bottom-[15%] -translate-x-1/2 z-10 w-[210px] sm:w-[320px] lg:w-[400px] h-6 rounded-full bg-[#141414]/[0.12] blur-xl will-change-transform"
        />
      </div>

      {/* 6. CRISP BOTTOM-LEFT VIDEO THUMBNAIL ANCHOR (exact normal-size play button, zero scaling distortion) */}
      <button
        ref={thumbRef}
        type="button"
        onClick={scrollToVideoStage}
        aria-label="Play full bakehouse film"
        className={`group absolute bottom-5 sm:bottom-6 lg:bottom-8 left-5 sm:left-10 lg:left-12 z-40 w-[168px] sm:w-[216px] lg:w-[256px] aspect-[16/9] rounded-xl bg-[#141414] overflow-hidden shadow-[0_14px_30px_rgba(20,20,20,0.2)] cursor-pointer ${
          isExpanded ? "pointer-events-none" : "pointer-events-auto"
        }`}
      >
        <Image
          src="/images/bakehouse-batch.jpg"
          alt="Watch the hearth batch bake"
          fill
          priority
          sizes="260px"
          className="object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-[#141414]/20 group-hover:bg-[#141414]/30 transition-colors" />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#A8161B] text-white flex items-center justify-center shadow-lg">
            <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current ml-0.5" />
          </span>
        </span>
      </button>

      {/* 7. FULL 16:9 GPU-SCALED YOUTUBE CINEMA STAGE (NO Tailwind translate classes!) */}
      <div
        ref={stageRef}
        className="absolute inset-0 m-auto z-30 w-[min(92vw,calc((100svh-116px)*16/9),1280px)] aspect-[16/9] bg-[#0F0F0F] overflow-hidden shadow-[0_30px_80px_-14px_rgba(20,20,20,0.5)] opacity-0 will-change-transform origin-center"
        style={{ borderRadius: "20px" }}
      >
        <iframe
          ref={iframeRef}
          src={YOUTUBE_EMBED_URL}
          title="KOOKY KIND molten chocolate cookie hearth film"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className={`absolute inset-0 w-full h-full border-0 ${
            isExpanded ? "pointer-events-auto" : "pointer-events-none"
          }`}
        />

        {/* Cinema Controls Bar (fades in once video zooms near-fullscreen) */}
        <div
          className={`cinema-controls-bar absolute inset-x-0 bottom-0 z-20 p-4 sm:p-6 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex flex-wrap items-end justify-between gap-3 opacity-0 ${
            isExpanded ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="text-white space-y-0.5">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/75">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E61D25] animate-pulse" />
              <span>From the Oven</span>
            </div>
            <div className="text-base sm:text-xl font-extrabold tracking-tight">
              Thick, warm, fresh out of the oven.
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "Unmute video" : "Mute video"}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <a
              href={YOUTUBE_WATCH_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="Watch on YouTube"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </a>

            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-[#6B1214] hover:bg-[#84181B] text-white text-xs font-bold transition-colors shadow-lg"
            >
              <span>Shop Cookies</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* 8. BOTTOM-CENTER "Scroll to explore" INDICATOR */}
      <button
        type="button"
        onClick={scrollToVideoStage}
        aria-label="Scroll to explore bakehouse film"
        className="poster-scroll-cue absolute bottom-4 sm:bottom-5 right-6 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 z-40 flex flex-col items-center gap-1.5 text-[#141414]/80 hover:text-[#6B1214] transition-colors cursor-pointer"
      >
        <span className="w-px h-6 bg-[#141414]/20" />
        <span className="w-[18px] h-[28px] rounded-full border-[1.5px] border-current flex items-start justify-center pt-1.5">
          <span className="scroll-mouse-dot w-[2.5px] h-[5px] rounded-full bg-current" />
        </span>
        <span className="text-[10px] sm:text-[11px] font-semibold tracking-tight whitespace-nowrap">
          Scroll to explore
        </span>
        <ChevronDown className="w-3.5 h-3.5 -mt-1 opacity-75" />
      </button>
    </section>
  );
}
