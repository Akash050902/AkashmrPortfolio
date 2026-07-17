"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import confetti from "canvas-confetti";
import { Mail, Copy, Check } from "lucide-react";
import { trackClick } from "@/utils/track";

import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

export default function Footer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const emailAddress = "mr.akashmr0509@gmail.com";

  // Trigger viewport screen shake when scrolling to the very bottom
  useGSAP(() => {
    ScrollTrigger.create({
      trigger: containerRef.current,
      start: "bottom bottom",
      onEnter: () => {
        // Subtle screen shake
        document.body.classList.add("shake-effect");
        setTimeout(() => {
          document.body.classList.remove("shake-effect");
        }, 300);
      },
    });
  }, { scope: containerRef });

  const handleCopyEmail = (e: React.MouseEvent<HTMLButtonElement>) => {
    navigator.clipboard.writeText(emailAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    trackClick("email_click", emailAddress);

    // 1. Trigger Canvas Confetti in neon pink, yellow, and black colors
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.85 },
      colors: ["#e11d48", "#facc15", "#0c0c0d"],
    });

    // 2. Spawn comic word burst at click location
    const x = e.clientX;
    const y = e.clientY;

    const words = ["COPIED! ⚡", "THWIP! 🕸️", "ZAP! ⚡", "BOOM! 💥"];
    
    words.forEach((word, index) => {
      // Create element
      const el = document.createElement("div");
      el.innerText = word;
      el.className = "fixed pointer-events-none z-[10000] font-mono font-black italic tracking-tighter text-manga-black px-3.5 py-1.5 border-2 border-manga-black bg-manga-yellow shadow-[2.5px_2.5px_0px_#000] uppercase text-xs";
      el.style.left = `${x - 40}px`;
      el.style.top = `${y - 20}px`;
      el.style.transform = "scale(0) rotate(0deg)";
      document.body.appendChild(el);

      // Animate explosion in random directions
      const angle = (Math.PI * 2 / words.length) * index + (Math.random() - 0.5) * 0.4;
      const velocity = Math.random() * 80 + 70;
      const targetX = Math.cos(angle) * velocity;
      const targetY = Math.sin(angle) * velocity;
      const rotation = (Math.random() - 0.5) * 45;

      gsap.to(el, {
        x: targetX,
        y: targetY,
        scale: Math.random() * 0.3 + 0.95,
        rotation: rotation,
        duration: 0.6,
        ease: "back.out(2)",
      });

      gsap.to(el, {
        opacity: 0,
        delay: 0.55,
        duration: 0.2,
        onComplete: () => {
          el.remove();
        },
      });
    });
  };

  return (
    <footer
      ref={containerRef}
      id="footer"
      className="relative flex min-h-screen w-full flex-col justify-between bg-manga-paper px-6 py-12 overflow-hidden halftone-bg border-t-3 border-manga-black"
    >
      {/* Background dense halftone dots overlay */}
      <div 
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#0c0c0d 1.5px, transparent 1.5px)",
          backgroundSize: "8px 8px",
        }}
      ></div>

      {/* TOP HEADER: Comic Bar Decal */}
      <div className="relative z-10 flex w-full flex-wrap items-center justify-between border-3 border-manga-black bg-white py-3.5 font-mono text-[10px] font-black tracking-widest uppercase md:text-xs shadow-[3px_3px_0px_#000]">
        <div className="flex items-center gap-4">
          <span className="bg-manga-red px-3 py-1 text-white border-r border-manga-black">AKASH SPECIAL #097</span>
          <span className="hidden md:inline text-manga-black/75">{"// ISSUE 01 // VOL. 2026"}</span>
        </div>
        <div className="flex items-center gap-6 pr-4">
          <span className="text-manga-orange animate-pulse">APPROVED FOR ALL VIEWERS</span>
          <span className="bg-manga-yellow px-2.5 py-1 text-manga-black font-black border border-manga-black shadow-[1.5px_1.5px_0px_#000]">$0.25 CENTS</span>
        </div>
      </div>

      {/* CENTER: Comic Cover Layout */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center justify-center py-10 md:py-20">
        
        {/* Cover Title */}
        <div className="text-center space-y-4 w-full">
          <div className="relative text-center group cursor-default py-6 overflow-hidden">
            {/* Text — always visible, slides up on hover */}
            <h2
              className="relative z-10 text-5xl font-black italic tracking-tighter text-manga-yellow md:text-8xl select-none transition-all duration-300 group-hover:-translate-y-2 group-hover:scale-105"
              style={{ textShadow: "4px 4px 0px #e50914" }}
            >
              {"THAT'S ALL FOLKS..."}
            </h2>
            {/* Caution Stripe — slides UP from below, IN FRONT of text */}
            <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-400 ease-out z-20 bg-manga-yellow border-y-2 border-manga-black py-3 flex items-center overflow-hidden">
              <div className="w-[200%] flex gap-6 text-manga-black font-mono text-sm font-black tracking-widest whitespace-nowrap animate-[marquee_12s_linear_infinite]">
                {"MISSION LOG COMPLETE // SYSTEM ENGAGED // CLASS: PRODUCT DESIGN // TO BE CONTINUED // MISSION LOG COMPLETE // SYSTEM ENGAGED // CLASS: PRODUCT DESIGN // TO BE CONTINUED // "}
              </div>
            </div>
          </div>
          <p className="font-mono text-xs text-manga-orange font-black uppercase tracking-widest md:text-sm">
            {"Interested in building products that break the mold? Let's talk."}
          </p>
        </div>

        {/* Massive copy email box (Shipping Label style) */}
        <div className="mt-12 flex w-full max-w-xl flex-col items-center justify-center relative">
          <button
            onClick={handleCopyEmail}
            className="group relative flex w-full items-center justify-between border-3 border-manga-black bg-white px-6 py-6 shadow-brutal-lg transition-all duration-300 hover:translate-x-1 hover:translate-y-1 hover:shadow-none hover:bg-manga-yellow active:scale-95 text-manga-black"
            style={{ transform: "rotate(-1.2deg)" }}
          >
            <div className="flex items-center gap-4">
              <Mail className="h-5 w-5 text-manga-red group-hover:text-manga-black" />
              <span className="font-mono text-xs font-black tracking-wider md:text-base">
                {emailAddress}
              </span>
            </div>
            
            {copied ? (
              <Check className="h-5.5 w-5.5 text-manga-green group-hover:text-manga-black" />
            ) : (
              <Copy className="h-4.5 w-4.5 text-manga-orange group-hover:text-manga-black transition-transform group-hover:scale-110" />
            )}
          </button>

          <span className="mt-6 font-mono text-[10px] font-black text-manga-orange tracking-widest uppercase">
            {"// CLICK TO COPY & TRIGGER COMIC EXPLO"}
          </span>
        </div>

        {/* Social Links Row */}
        <div className="relative z-10 flex flex-wrap gap-3 mt-12 justify-center">
          <a
            href="https://www.linkedin.com/in/akashmr050902/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackClick("linkedin_click", "LinkedIn Profile")}
            className="border-2 border-manga-black bg-white px-4 py-1.5 font-mono text-[10px] font-black tracking-widest text-manga-black shadow-[2px_2px_0px_#0c0c0d] hover:bg-manga-yellow hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all duration-200"
          >
            LINKEDIN
          </a>
          <a
            href="https://x.com/me_akashmr"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackClick("x_click", "X Profile")}
            className="border-2 border-manga-black bg-white px-4 py-1.5 font-mono text-[10px] font-black tracking-widest text-manga-black shadow-[2px_2px_0px_#0c0c0d] hover:bg-manga-yellow hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all duration-200"
          >
            X (TWITTER)
          </a>
        </div>

      </div>

      {/* BOTTOM FOOTER: Copyright, Barcode, Decals */}
      <div className="relative z-10 flex w-full flex-col items-center justify-between gap-6 border-t-2 border-manga-black/15 pt-8 font-mono text-[10px] text-manga-black/60 md:flex-row">
        
        <div>
          © 2026 AKASH M R. ALL RIGHTS RESERVED. CODED STATIC IN NEXTJS + GSAP.
        </div>

        {/* Barcode graphic */}
        <div className="flex items-center gap-3 bg-white p-2 border border-manga-black shadow-[1.5px_1.5px_0px_#000]">
          {/* Mock barcode lines */}
          <div className="flex h-8 gap-[1px]">
            <div className="w-[3px] bg-black"></div>
            <div className="w-[1px] bg-black"></div>
            <div className="w-[2px] bg-black"></div>
            <div className="w-[1px] bg-black"></div>
            <div className="w-[4px] bg-black"></div>
            <div className="w-[2px] bg-black"></div>
            <div className="w-[1px] bg-black"></div>
            <div className="w-[3px] bg-black"></div>
            <div className="w-[1px] bg-black"></div>
            <div className="w-[2px] bg-black"></div>
            <div className="w-[4px] bg-black"></div>
            <div className="w-[1px] bg-black"></div>
          </div>
          <span className="font-mono text-[10px] font-black text-black select-none">
            90BC-00A9-08C5-40F6
          </span>
        </div>

      </div>
    </footer>
  );
}
