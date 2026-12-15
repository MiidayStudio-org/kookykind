"use client";

import { Flame, Layers, Sparkles } from "lucide-react";

export default function AboutStorySection() {
  const focusItems = [
    {
      icon: Flame,
      title: "Hearth-baked",
      subtitle: "fresh every hour",
    },
    {
      icon: Layers,
      title: "Molten centers",
      subtitle: "& craggy rims",
    },
    {
      icon: Sparkles,
      title: "Clean pantry",
      subtitle: "zero fake junk",
    },
  ];

  return (
    <section id="about" className="w-full bg-[#F5F5F5] text-[#141414] py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left 4 Cols: OUR FOCUS */}
          <div className="lg:col-span-4 space-y-6">
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#141414]/55">
              OUR FOCUS
            </div>

            <div className="space-y-5">
              {focusItems.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white border border-[#141414]/10 flex items-center justify-center text-[#141414] flex-shrink-0">
                      <Icon className="w-4 h-4 stroke-[1.75]" />
                    </div>
                    <div className="text-xs leading-snug">
                      <div className="font-bold text-[#141414]">{item.title}</div>
                      <div className="text-[#141414]/60">{item.subtitle}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 8 Cols: ABOUT US */}
          <div className="lg:col-span-8 space-y-6">
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF5500]">
              ABOUT US
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.12] tracking-tight text-[#141414]">
              Turning heritage flour and cultured butter into unforgettable flavor stories.
            </h2>

            <p className="text-sm text-[#141414]/65 max-w-2xl leading-relaxed">
              We pair traditional French pastry technique with unapologetic molten fillings, hand-chopped single-origin couverture, and flaky sea salt.
            </p>

            <div className="pt-2 flex items-center gap-5">
              <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#141414]">
                47+
              </span>
              <span className="text-xs font-medium text-[#141414]/60 leading-snug max-w-[140px]">
                Small-batch hearth recipes perfected
              </span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
