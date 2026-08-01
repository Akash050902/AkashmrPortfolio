"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Award } from "lucide-react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function ArcTimeline() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);

  const achievements = [
    "Increased repeat orders and user retention by designing a post-order growth loop with loyalty features.",
    "Boosted small-event orders by creating curated ordering experiences that eliminated decision fatigue.",
    "Improved the app store rating by launching a streamlined user feedback system with in-app and WhatsApp notification triggers.",
    "Reduced operational errors and delays by building internal tools for better cross-team coordination and improved workflow efficiency."
  ];

  useGSAP(() => {
    // Left panel slide-in
    gsap.fromTo(
      leftPanelRef.current,
      { x: -100, rotate: -5, opacity: 0 },
      {
        x: 0,
        rotate: -2,
        opacity: 1,
        duration: 0.8,
        ease: "back.out(1.5)",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 60%",
        },
      }
    );

    // Right panel entry
    gsap.fromTo(
      rightPanelRef.current,
      { x: 100, rotate: 5, opacity: 0 },
      {
        x: 0,
        rotate: 1,
        opacity: 1,
        duration: 0.8,
        ease: "back.out(1.5)",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 60%",
        },
      }
    );

    // Staggered list slide-in (no vibration, clean move-in from right)
    gsap.fromTo(
      ".achievement-item",
      { x: 60, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.5,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: rightPanelRef.current,
          start: "top 60%",
        },
      }
    );
  }, { scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      id="arc"
      className="relative min-h-screen w-full bg-manga-black py-24 px-6 overflow-hidden halftone-bg"
    >
      {/* Background Section Title */}
      <div className="absolute left-6 top-8 select-none font-mono text-xs tracking-widest text-manga-yellow md:left-12 md:top-12">
        {"// SECTION 03: THE ARC (EXPERIENCE)"}
      </div>

      <div className="mx-auto max-w-6xl">
        
        {/* Header Title */}
        <div className="mb-20 text-center">
          <h2
            className="text-4xl font-black italic tracking-tighter text-white md:text-6xl"
            style={{ textShadow: "4px 4px 0px #e50914" }}
          >
            ACTIVE MISSION
          </h2>
          <p className="mt-4 font-mono text-xs text-manga-yellow uppercase tracking-widest">
            A single hero-arc. High-density design logistics.
          </p>
        </div>

        {/* Redesign Layout: Dual Column Classified folder */}
        <div className="relative flex flex-col gap-12 md:flex-row md:items-stretch">
          
          {/* Left Column: Mission Profile Card */}
          <div
            ref={leftPanelRef}
            className="flex-1 border-3 border-white bg-manga-charcoal p-8 shadow-[6px_6px_0px_#ffcc00] flex flex-col justify-between"
            style={{ transform: "rotate(-2deg)" }}
          >
            <div>
              <div className="flex items-center justify-between border-b-2 border-white/20 pb-4 mb-6">
                <span className="font-mono text-[10px] font-black text-manga-yellow tracking-widest uppercase">
                  FILE ID: 097-PD
                </span>
                <Award className="h-5 w-5 text-manga-red animate-pulse" />
              </div>

              <div className="space-y-6">
                <div>
                  <span className="font-mono text-[10px] text-white/50 tracking-widest uppercase">{"// TARGET COMPANY"}</span>
                  <h3 className="text-3xl font-black italic text-white tracking-tighter mt-1">
                    CRAFT MY PLATE
                  </h3>
                  <p className="font-mono text-xs text-manga-yellow font-bold">FoodTech & Catering Ops</p>
                </div>

                <div>
                  <span className="font-mono text-[10px] text-white/50 tracking-widest uppercase">{"// CURRENT DEPLOYMENT"}</span>
                  <h4 className="text-xl font-black italic text-white mt-1">
                    PRODUCT DESIGNER
                  </h4>
                  <p className="font-mono text-xs text-manga-yellow font-bold mt-0.5">APRIL 2025 — JULY 2026</p>
                </div>

                <div className="border-t border-dashed border-white/20 pt-4">
                  <span className="font-mono text-[10px] text-white/50 tracking-widest uppercase">{"// MISSION OBJECTIVE"}</span>
                  <p className="font-mono text-xs text-white/70 leading-relaxed mt-1">
                    I designed end-to-end experiences across the consumer app, a vendor-facing business platform, and internal operational tools along with building and maintaining a design system from scratch.
                  </p>
                </div>
              </div>
            </div>

            {/* Classified Stamp */}
            <div className="mt-8 flex justify-center">
              <div 
                className="border-3 border-dashed border-manga-red bg-manga-black px-6 py-2 font-mono text-sm font-black tracking-widest text-manga-red rotate-6 select-none"
                style={{ textShadow: "1px 1px 0px #000" }}
              >
                {"CLASSIFIED // ACTIVE ROLE"}
              </div>
            </div>
          </div>



          {/* Right Column: Achievements log list */}
          <div
            ref={rightPanelRef}
            className="flex-[1.5] flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div className="font-mono text-[10px] text-white/40 tracking-widest uppercase pl-2 mb-2">
                {"// VERIFIED ACHIEVEMENTS"}
              </div>

              {achievements.map((item, idx) => (
                <div
                  key={idx}
                  className="achievement-item group relative border-2 border-manga-yellow bg-manga-yellow p-5 shadow-[4px_4px_0px_#e50914] transition-all duration-300 hover:-translate-y-1 hover:shadow-[6px_6px_0px_#e50914] cursor-default"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center border-2 border-manga-black font-mono text-[10px] font-black text-manga-black">
                      {`0${idx + 1}`}
                    </div>
                    <p className="font-mono text-xs leading-relaxed text-manga-black font-bold">
                      {item}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom stamp */}
            <div className="font-mono text-[10px] text-white/40 tracking-widest pl-2">
              {"// ECOSYSTEMS BUILT: B2C, B2B & OPS // CORE COMPETENCY: PRODUCT DESIGN"}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
