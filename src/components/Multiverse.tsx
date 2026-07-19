"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ExternalLink, Lock } from "lucide-react";
import Image from "next/image";
import { trackClick } from "@/utils/track";

interface Project {
  id: string;
  title: string;
  category: string;
  role: string[];
  description: string;
  color: string;
  gradient: string;
  previewType: "dashboard" | "mobile" | "workflow";
  link?: string;
}

const PROJECTS: Project[] = [
  {
    id: "wissh",
    title: "WISSH VENDOR APP",
    category: "Featured B2B App",
    role: ["UX RESEARCH", "HI-FI DESIGN", "PROTOTYPE"],
    description: "Wissh for Vendors is a mobile app I designed for event service providers to manage enquiries, nurture leads, and convert them into customers. Redefined vendor scheduling matrices and unified lead management into a singular real-time workflow.",
    color: "#facc15",
    gradient: "from-amber-100 to-amber-200",
    previewType: "mobile",
    link: "https://www.figma.com/deck/LBvTp3SS6GxOiFQFvNtf9c/Wysh-Presentation?node-id=1-42&t=0MiPmOp70oeluFNL-1",
  },
  {
    id: "loyalty-referral",
    title: "LOYALTY & REFERRAL",
    category: "Growth & Retention",
    role: ["BEHAVIORAL DESIGN", "GAMIFICATION", "RETENTION"],
    description: "A behavioural retention system, combining tiered loyalty, trigger-based referrals, and post-delivery feedback into one connected loop that resulted in repeat orders up 11% and app rating improved from 3.4 to 4.3.",
    color: "#e11d48",
    gradient: "from-rose-100 to-rose-200",
    previewType: "dashboard",
    link: "https://www.figma.com/deck/9nFVjy4PzHznT4hxHD4db7/Loyalty-program-case-study?node-id=1-23955&t=MRspRjbuUh4huRHa-1",
  },
  {
    id: "sales-ops",
    title: "CLOSING THE GAPS IN SALES-OPS",
    category: "Operations Efficiency",
    role: ["PRODUCT STRATEGY", "WORKFLOW SYSTEMS", "UX DESIGN"],
    description: "An internal tool that replaced manual coordination with structured order tracking. Streamlined supply chain metrics, eliminating manual coordination, errors, and back-and-forth communication.",
    color: "#16a34a",
    gradient: "from-emerald-100 to-emerald-200",
    previewType: "workflow",
  },
];

export default function Multiverse() {
  const triggerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<HTMLDivElement[]>([]);

  useGSAP(() => {
    // Media Query for Desktop horizontal scroll Z-axis drift
    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const cards = cardRefs.current;
      if (!cards || cards.length === 0) return;

      // Pin the section and choreograph Z-axis entry
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerRef.current,
          start: "top top",
          end: "+=220%", // Screen scroll multiplier
          pin: true,
          scrub: 1,
          anticipatePin: 1,
        },
      });

      // Animate the cards fanning / drifting in from Z-axis
      cards.forEach((card, index) => {
        if (!card) return;

        if (index === 0) {
          // First card starts in focus
          tl.to(card, {
            z: 0,
            scale: 1,
            opacity: 1,
            xPercent: 0,
            duration: 1,
          });
        } else {
          // Subsequent cards drift forward from deep background
          tl.fromTo(
            card,
            {
              z: -1000,
              scale: 0.6,
              opacity: 0,
              xPercent: 110,
            },
            {
              z: 0,
              scale: 1,
              opacity: 1,
              xPercent: 0,
              duration: 2.2,
              ease: "power2.out",
            },
            `>-0.9`
          );
        }

        // Slide left completely out of the viewport and fade out
        if (index < cards.length - 1) {
          tl.to(card, {
            xPercent: -250,
            z: -600,
            opacity: 0,
            scale: 0.7,
            duration: 1.5,
            ease: "power2.inOut",
          });
        }
      });
    });

    return () => mm.revert();
  }, { scope: triggerRef });

  return (
    <div ref={triggerRef} className="relative w-full bg-manga-paper border-t-3 border-b-3 border-manga-black">
      
      {/* ========================================================
          DESKTOP VERSION (Pinned Horizontal fan-out)
         ======================================================== */}
      <section
        ref={containerRef}
        id="multiverse"
        className="relative hidden md:flex h-screen w-full flex-col justify-center overflow-hidden px-6 bg-manga-paper graph-grid"
        style={{ perspective: "1500px" }}
      >
        {/* Background Section Title */}
        <div className="absolute left-12 top-12 select-none font-mono text-[10px] font-black tracking-widest text-manga-orange">
          {"// SECTION 02: SELECTED WORKS (CASE STUDIES)"}
        </div>

        {/* Outer container */}
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-center">
          {/* Card Showcase Area */}
          <div className="relative flex h-[480px] w-full items-center justify-center">
            {PROJECTS.map((project, idx) => (
              <div
                key={project.id}
                ref={(el) => { if (el) cardRefs.current[idx] = el; }}
                className="absolute flex h-full w-full flex-col overflow-hidden border-3 border-manga-black bg-white shadow-brutal-lg md:flex-row"
                style={{
                  transformStyle: "preserve-3d",
                  zIndex: PROJECTS.length - idx,
                  transform: `rotate(${idx % 2 === 0 ? -1 : 1.2}deg) skewX(${idx % 2 === 0 ? -0.5 : 0.5}deg)`,
                }}
              >
                {/* Left Side: Mockup / Visual Container */}
                <div className="relative h-full w-1/2 overflow-hidden border-r-3 border-manga-black bg-manga-paper-dark">
                  
                  {/* Visual Mockup Renderer */}
                  <div className={`absolute inset-0 flex items-center justify-center bg-gradient-to-br ${project.gradient} p-8`}>
                    
                    {project.id === "wissh" && (
                      <div className="relative h-[95%] w-[95%] border-3 border-manga-black bg-white shadow-2xl overflow-hidden rounded-md">
                        <Image
                          src="/wissh.png"
                          alt="Wissh Vendor App Mockup"
                          fill
                          className="object-cover"
                          priority
                        />
                      </div>
                    )}

                    {project.id === "loyalty-referral" && (
                      <div className="relative h-[95%] w-[95%] border-3 border-manga-black bg-white shadow-2xl overflow-hidden rounded-md">
                        <Image
                          src="/loyalty.png"
                          alt="Loyalty & Referral Mockup"
                          fill
                          className="object-cover"
                          priority
                        />
                      </div>
                    )}

                    {project.id === "sales-ops" && (
                      <div className="relative h-[95%] w-[95%] border-3 border-manga-black bg-white shadow-2xl overflow-hidden rounded-md">
                        <Image
                          src="/comingSoon.png"
                          alt="Closing the Gaps in Sales-Ops Mockup"
                          fill
                          className="object-cover"
                          priority
                        />
                      </div>
                    )}

                  </div>

                  {/* Ben-Day Dot Pattern Overlay */}
                  <div
                    className="absolute inset-0 bg-transparent opacity-100 transition-opacity duration-300 pointer-events-none"
                    style={{
                      backgroundImage: "radial-gradient(rgba(12,12,13,0.15) 1.5px, transparent 1.5px)",
                      backgroundSize: "8px 8px",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = "0";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = "1";
                    }}
                  ></div>
                </div>

                {/* Right Side: Copy Content */}
                <div className="flex h-full w-1/2 flex-col justify-between p-8">
                  <div className="space-y-3.5">
                    {/* Category Label */}
                    <div className="font-mono text-[10px] font-black tracking-widest text-manga-orange">
                      {"// "}{project.category.toUpperCase()}
                    </div>

                    {/* Headline */}
                    <h3 
                      className="text-2xl font-black italic tracking-tighter text-manga-black md:text-3xl"
                      style={{ textShadow: "1.5px 1.5px 0px #facc15" }}
                    >
                      {project.title}
                    </h3>

                    {/* Description */}
                    <p className="font-mono text-[11px] leading-relaxed text-manga-charcoal/80">
                      {project.description}
                    </p>
                  </div>

                  <div className="mt-0 flex flex-col gap-4">
                    {/* Role Sticker Tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {project.role.map((tag) => (
                        <div
                          key={tag}
                          className="border border-manga-black bg-manga-paper-dark px-2.5 py-0.5 font-mono text-[10px] font-black tracking-wider text-manga-black shadow-[1.5px_1.5px_0px_#0c0c0d]"
                          style={{ transform: "rotate(-1deg)" }}
                        >
                          {tag}
                        </div>
                      ))}
                    </div>

                    {/* Button */}
                    {project.id === "sales-ops" ? (
                      <div
                        onClick={() => trackClick("case_study_click", project.title + " (Locked)")}
                        className="flex items-center justify-between border-2 border-manga-black bg-stone-100 px-4 py-2.5 font-mono text-[10px] font-black tracking-widest text-manga-black/40 cursor-pointer select-none"
                      >
                        <span>COMING SOON</span>
                        <Lock className="h-3.5 w-3.5 text-manga-black/50" />
                      </div>
                    ) : (
                      <a
                        href={project.link || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackClick("case_study_click", project.title)}
                        className="group flex items-center justify-between border-2 border-manga-black bg-white px-4 py-2.5 font-mono text-[10px] font-black tracking-widest text-manga-black shadow-brutal transition-all duration-300 hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none hover:bg-manga-orange"
                      >
                        <span>VIEW DEEP DIVE</span>
                        <ExternalLink className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </a>
                    )}
                  </div>
                </div>

              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          MOBILE VERSION (Swipeable Snapping Carousel)
         ======================================================== */}
      <section
        id="multiverse-mobile"
        className="relative block md:hidden w-full bg-manga-paper py-16 px-4 graph-grid overflow-hidden"
      >
        {/* Background Section Title */}
        <div className="mb-8 select-none font-mono text-[10px] font-black tracking-widest text-manga-orange">
          {"// SECTION 02: SELECTED WORKS (CASE STUDIES)"}
        </div>

        {/* Swipeable Swiper Container */}
        <div className="flex w-full overflow-x-auto gap-6 px-2 py-4 snap-x snap-mandatory scrollbar-none">
          {PROJECTS.map((project, idx) => (
            <div
              key={project.id + "-mobile"}
              className="flex-shrink-0 w-[85vw] max-w-[320px] snap-center flex flex-col border-3 border-manga-black bg-white shadow-brutal"
              style={{
                transform: `rotate(${idx % 2 === 0 ? -0.8 : 0.8}deg)`,
              }}
            >
              {/* Top Graphic Header (Mockup) */}
              <div className={`relative h-[180px] w-full overflow-hidden border-b-3 border-manga-black bg-gradient-to-br ${project.gradient} flex items-center justify-center p-4`}>
                
                {project.id === "wissh" && (
                  <div className="relative h-[95%] w-[95%] border-2 border-manga-black bg-white shadow-lg overflow-hidden rounded-md">
                    <Image
                      src="/wissh.png"
                      alt="Wissh Vendor App Mockup"
                      fill
                      className="object-cover"
                      priority
                    />
                  </div>
                )}

                {project.id === "loyalty-referral" && (
                  <div className="relative h-[95%] w-[95%] border-2 border-manga-black bg-white shadow-lg overflow-hidden rounded-md">
                    <Image
                      src="/loyalty.png"
                      alt="Loyalty & Referral Mockup"
                      fill
                      className="object-cover"
                      priority
                    />
                  </div>
                )}

                {project.id === "sales-ops" && (
                  <div className="relative h-[95%] w-[95%] border-2 border-manga-black bg-white shadow-lg overflow-hidden rounded-md">
                    <Image
                      src="/comingSoon.png"
                      alt="Closing the Gaps in Sales-Ops Mockup"
                      fill
                      className="object-cover"
                      priority
                    />
                  </div>
                )}

                {/* Ben-Day Dot Pattern Overlay */}
                <div
                  className="absolute inset-0 bg-transparent opacity-100 pointer-events-none"
                  style={{
                    backgroundImage: "radial-gradient(rgba(12,12,13,0.1) 1.5px, transparent 1.5px)",
                    backgroundSize: "6px 6px",
                  }}
                ></div>
              </div>

              {/* Bottom Content Area */}
              <div className="flex flex-col p-5 space-y-4">
                <div className="space-y-2">
                  <div className="font-mono text-[10px] font-black tracking-widest text-manga-orange">
                    {"// "}{project.category.toUpperCase()}
                  </div>
                  <h3 className="text-xl font-black italic tracking-tighter text-manga-black">
                    {project.title}
                  </h3>
                  <p className="font-mono text-[10px] leading-relaxed text-manga-charcoal/80">
                    {project.description}
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  {/* Role Tags */}
                  <div className="flex flex-wrap gap-1">
                    {project.role.map((tag) => (
                      <div
                        key={tag}
                        className="border border-manga-black bg-manga-paper-dark px-2 py-0.5 font-mono text-[10px] font-black text-manga-black"
                      >
                        {tag}
                      </div>
                    ))}
                  </div>

                  {/* Button */}
                  {project.id === "sales-ops" ? (
                    <div
                      onClick={() => trackClick("case_study_click", project.title + " (Locked)")}
                      className="flex items-center justify-between border-2 border-manga-black bg-stone-100 px-3 py-2 font-mono text-[10px] font-black tracking-widest text-manga-black/40 cursor-pointer select-none"
                    >
                      <span>COMING SOON</span>
                      <Lock className="h-3.5 w-3.5 text-manga-black/50" />
                    </div>
                  ) : (
                    <a
                      href={project.link || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackClick("case_study_click", project.title)}
                      className="flex items-center justify-between border-2 border-manga-black bg-white px-3 py-2 font-mono text-[10px] font-black tracking-widest text-manga-black shadow-brutal hover:bg-manga-orange"
                    >
                      <span>VIEW DEEP DIVE</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>

            </div>
          ))}
        </div>

        {/* Swipe Prompt Decal */}
        <div className="mt-4 flex justify-center items-center gap-2">
          <span className="font-mono text-[10px] text-manga-black/40 animate-pulse font-black">
            {"← SWIPE TO VIEW PROJECTS →"}
          </span>
        </div>
      </section>
    </div>
  );
}
