"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Image from "next/image";

import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

export default function AboutMe() {
  const containerRef = useRef<HTMLDivElement>(null);
  const textContainerRef = useRef<HTMLDivElement>(null);
  const imgWrapperRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const textContainer = textContainerRef.current;
    if (!textContainer) return;

    // Split text into words/letters for comic-style typewriter irregularity
    const text = textContainer.innerText;
    textContainer.innerHTML = ""; // Clear existing text

    // Create spans for each word
    const words = text.split(" ");
    words.forEach((word) => {
      const wordSpan = document.createElement("span");
      wordSpan.className = "inline-block mr-2 mb-1";
      
      // Split word into letters
      const letters = word.split("");
      letters.forEach((char) => {
        const letterSpan = document.createElement("span");
        letterSpan.className = "about-letter inline-block opacity-0 translate-y-4";
        letterSpan.innerText = char;
        wordSpan.appendChild(letterSpan);
      });

      textContainer.appendChild(wordSpan);
    });

    // Stagger letters fade-in + erratic jumps (comic style)
    const letters = textContainer.querySelectorAll(".about-letter");
    
    gsap.to(letters, {
      opacity: 1,
      y: 0,
      rotate: () => (Math.random() - 0.5) * 15,
      scale: () => Math.random() * 0.15 + 0.95,
      duration: 0.3,
      stagger: 0.015,
      ease: "back.out(2)",
      scrollTrigger: {
        trigger: textContainer,
        start: "top 85%",
        toggleActions: "play none none none",
      },
    });

    // Parallax on the collage elements
    gsap.fromTo(
      imgWrapperRef.current,
      { y: 40 },
      {
        y: -40,
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );
  }, { scope: containerRef });

  return (
    <section
      ref={containerRef}
      id="about"
      className="relative min-h-screen w-full py-24 px-6 overflow-hidden border-b-3 border-manga-black"
      style={{ backgroundColor: "#ffffff" }}
    >
      {/* Light halftone overlay for paper texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.06]"
        style={{
          backgroundImage: "radial-gradient(#050505 1px, transparent 1px)",
          backgroundSize: "10px 10px",
        }}
      />

      {/* Background Section Title */}
      <div className="absolute left-6 top-8 select-none font-mono text-[10px] font-black tracking-widest text-manga-black/40 md:left-12 md:top-12">
        {"// SECTION 04: THE ORIGIN STORY (ABOUT ME)"}
      </div>

      <div className="mx-auto flex max-w-6xl min-h-[80vh] flex-col items-center justify-center gap-12 md:flex-row md:gap-20 relative z-10">
        
        {/* Left Side: Polaroid ID Badge Collage */}
        <div 
          ref={imgWrapperRef}
          className="relative flex h-[380px] w-[300px] items-center justify-center md:h-[500px] md:w-[390px]"
        >
          {/* Layer 1: Colored backing sheet */}
          <div 
            className="absolute h-[92%] w-[92%] bg-manga-yellow border-3 border-manga-black translate-x-3 translate-y-3 shadow-brutal"
            style={{ backgroundImage: "radial-gradient(rgba(0,0,0,0.08) 2px, transparent 2px)", backgroundSize: "10px 10px" }}
          ></div>

          {/* Layer 2: Polaroid Frame */}
          <div className="flutter-effect absolute h-[90%] w-[90%] bg-white border-3 border-manga-black p-4 pb-16 flex flex-col items-center justify-between shadow-brutal-lg">
            
            {/* Washi Tape Header Decal */}
            <div 
              className="absolute -top-4 left-1/2 -translate-x-1/2 border-2 border-manga-black bg-manga-green px-6 py-1 font-mono text-[10px] font-black tracking-widest text-white -rotate-3 shadow-[2.5px_2.5px_0px_#000] select-none whitespace-nowrap"
            >
              DOSSIER_TAG: #097
            </div>

            {/* Polaroid Photo Slot */}
            <div className="relative h-[82%] w-full border-2 border-manga-black bg-stone-100 overflow-hidden halftone-bg">
              {/* Profile Image */}
              <div className="relative h-full w-full">
                <Image
                  src="/paper-bg.png"
                  alt="Akash profile"
                  fill
                  className="object-contain object-bottom select-none filter contrast-105 saturate-110 drop-shadow-[0_4px_8px_rgba(0,0,0,0.15)]"
                  priority
                />
              </div>
            </div>

            {/* Bottom Polaroid handwriting metadata area */}
            <div className="w-full flex justify-between items-center px-1 font-mono text-[10px] font-black text-manga-charcoal uppercase">
              <span className="text-[10px]">AKASH M R / PD //</span>
              <span className="text-manga-red animate-pulse">● LIVE STATUS</span>
            </div>

          </div>

          {/* Additional sticker badge overlaps */}
          <div 
            className="absolute -bottom-4 -left-4 z-20 border-2 border-manga-black bg-manga-orange px-3 py-1 font-mono text-[10px] font-black text-white -rotate-12 shadow-[2px_2px_0px_#000] select-none"
          >
            NAMASKARAM!
          </div>

          <div 
            className="absolute top-1/2 -right-6 z-20 border-2 border-manga-black bg-white px-3 py-1 font-mono text-[10px] font-black text-manga-black rotate-6 shadow-[2px_2px_0px_#000] select-none"
          >
            VANAKKAM ⚡
          </div>
        </div>

        {/* Right Side: Copy Content */}
        <div className="flex max-w-xl flex-col justify-center space-y-8">
          
          <div className="space-y-4">
            <h2 
              className="text-4xl font-black italic tracking-tighter text-manga-black md:text-5xl"
              style={{ textShadow: "3px 3px 0px #e11d48" }}
            >
              ORIGIN STORY
            </h2>
            <div className="font-mono text-[10px] text-manga-orange font-black tracking-widest uppercase">
              {"// DESIGN METRICS // COMPUTER SCIENCE BRUTALISM"}
            </div>
          </div>

          {/* Stagger-typewriter text container */}
          <div
            ref={textContainerRef}
            className="font-mono text-xs leading-relaxed tracking-normal text-manga-charcoal md:text-sm"
          >
            {"I’m a product designer who is straight outta Madras. I get inspired by almost anyone who has a unique perspective about design and its impact on people and society. Unlike others, I actually build, like this portfolio and a tool I'm building, and hacking AI tools to do the heavy lifting for me. Off the canvas, I love playing games and love watching F1 race, so if you wanna play with me or wanna host a watch-party, hit me up. GGs!"}
          </div>

          {/* Streetwear decals / Retail stats sheet */}
          <div className="grid grid-cols-2 gap-4 border-t-2 border-dashed border-manga-black/15 pt-6">
            <div className="space-y-1">
              <span className="font-mono text-[10px] font-black tracking-widest text-manga-red">{"// SKILLSETS"}</span>
              <p className="font-mono text-[10px] font-black text-manga-charcoal/70">PRODUCT DESIGN / UX RESEARCH / BEHAVIOUR ANALYSYS / FUNNEL METRICS / PRODUCT STRATEGY</p>
            </div>
            <div className="space-y-1">
              <span className="font-mono text-[10px] font-black tracking-widest text-manga-green">{"// TOOLS"}</span>
              <p className="font-mono text-[10px] font-black text-manga-charcoal/70">FIGMA / ANTIGRAVITY / NOTEBOOKLM / ZEPLIN / MIXPANEL / POSTHOG</p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
