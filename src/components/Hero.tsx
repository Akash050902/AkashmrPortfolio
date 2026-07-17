"use client";

import { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowDown } from "lucide-react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface Sticker {
  id: number;
  emoji: string;
  label: string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  bg: string;
  border: string;
  text: string;
}

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleContainerRef = useRef<HTMLDivElement>(null);
  const redTitleRef = useRef<HTMLSpanElement>(null);
  const blueTitleRef = useRef<HTMLSpanElement>(null);
  const whiteTitleRef = useRef<HTMLSpanElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  // Draggable stickers state
  const [stickers, setStickers] = useState<Sticker[]>([
    { id: 1, emoji: "🤖", label: "AI FIRST DESIGNER", x: 12, y: 22, rotation: -12, scale: 1.1, bg: "bg-manga-red", border: "border-white", text: "text-white" },
    { id: 2, emoji: "🛠️", label: "PRODUCT BUILDER", x: 80, y: 15, rotation: 15, scale: 1, bg: "bg-manga-charcoal", border: "border-manga-yellow", text: "text-manga-yellow" },
    { id: 3, emoji: "📊", label: "METRICS FOCUSED", x: 74, y: 72, rotation: -8, scale: 1, bg: "bg-manga-yellow", border: "border-manga-black", text: "text-manga-black" },
    { id: 4, emoji: "⚡", label: "WORKFLOW OPTIMIZER", x: 10, y: 65, rotation: 10, scale: 1.05, bg: "bg-white", border: "border-manga-red", text: "text-manga-red" },
  ]);

  const [activeSticker, setActiveSticker] = useState<number | null>(null);
  const dragOffset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (window.innerWidth < 768) {
      const handle = setTimeout(() => {
        setStickers([
          { id: 1, emoji: "🤖", label: "AI FIRST DESIGNER", x: 4, y: 12, rotation: -12, scale: 0.9, bg: "bg-manga-red", border: "border-white", text: "text-white" },
          { id: 2, emoji: "🛠️", label: "PRODUCT BUILDER", x: 62, y: 10, rotation: 12, scale: 0.9, bg: "bg-manga-charcoal", border: "border-manga-yellow", text: "text-manga-yellow" },
          { id: 3, emoji: "📊", label: "METRICS FOCUSED", x: 62, y: 78, rotation: -8, scale: 0.9, bg: "bg-manga-yellow", border: "border-manga-black", text: "text-manga-black" },
          { id: 4, emoji: "⚡", label: "WORKFLOW OPTIMIZER", x: 4, y: 76, rotation: 8, scale: 0.9, bg: "bg-white", border: "border-manga-red", text: "text-manga-red" },
        ]);
      }, 50);
      return () => clearTimeout(handle);
    }
  }, []);

  const handlePointerDown = (id: number, e: React.PointerEvent<HTMLDivElement>) => {
    setActiveSticker(id);
    const rect = e.currentTarget.getBoundingClientRect();
    dragOffset.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeSticker === null || !containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const xPercent = ((e.clientX - containerRect.left - dragOffset.current.x) / containerRect.width) * 100;
    const yPercent = ((e.clientY - containerRect.top - dragOffset.current.y) / containerRect.height) * 100;

    setStickers((prev) =>
      prev.map((s) => (s.id === activeSticker ? { ...s, x: Math.max(0, Math.min(90, xPercent)), y: Math.max(0, Math.min(90, yPercent)) } : s))
    );
  };

  const handlePointerUp = (id: number, e: React.PointerEvent<HTMLDivElement>) => {
    setActiveSticker(null);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  useGSAP(() => {
    // 1. Entrance Slam
    const tl = gsap.timeline();
    tl.fromTo(
      titleContainerRef.current,
      { scale: 4, opacity: 0, rotationX: 45, filter: "blur(10px)" },
      {
        scale: 1,
        opacity: 1,
        rotationX: 12,
        filter: "blur(0px)",
        duration: 0.8,
        ease: "power4.inOut",
        onComplete: () => {
          document.body.classList.add("shake-effect");
          setTimeout(() => document.body.classList.remove("shake-effect"), 400);
        }
      }
    );

    tl.fromTo(
      tagRef.current,
      { scale: 0, rotate: -15, opacity: 0 },
      { scale: 1, rotate: -3, opacity: 1, duration: 0.4, ease: "back.out(2)" },
      "-=0.2"
    );

    tl.fromTo(
      bubbleRef.current,
      { x: -50, scale: 0, opacity: 0 },
      { x: 0, scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.5)" },
      "-=0.1"
    );

    // Stagger stickers float-in
    gsap.fromTo(
      ".draggable-sticker",
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.5, stagger: 0.1, ease: "back.out(1.5)", delay: 0.5 }
    );

    // 2. Parallax Chromatic Split on scroll
    gsap.to(redTitleRef.current, {
      x: -30,
      y: -80,
      opacity: 0.85,
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    gsap.to(blueTitleRef.current, {
      x: 30,
      y: -120,
      opacity: 0.85,
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    gsap.to(whiteTitleRef.current, {
      y: -40,
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    gsap.to(tagRef.current, {
      y: -100,
      rotate: 4,
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  }, { scope: containerRef });

  return (
    <section
      ref={containerRef}
      id="hero"
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-4 py-20 bg-manga-black halftone-bg"
    >
      {/* Background radial highlight */}
      <div className="absolute left-1/2 top-1/2 -z-20 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-manga-yellow/10 blur-[100px]"></div>

      {/* Draggable Stickers board */}
      <div className="absolute inset-0 pointer-events-none select-none z-10">
        <div className="absolute left-6 top-8 font-mono text-[10px] tracking-widest text-manga-orange font-black">
          {"// DRAG AND DROP STICKERS"}
        </div>
        {stickers.map((s) => (
          <div
            key={s.id}
            onPointerDown={(e) => handlePointerDown(s.id, e)}
            onPointerMove={handlePointerMove}
            onPointerUp={(e) => handlePointerUp(s.id, e)}
            className={`draggable-sticker absolute pointer-events-auto flex cursor-grab items-center gap-1.5 border-2 border-manga-black px-4 py-2 font-mono text-xs font-black shadow-[4px_4px_0px_rgba(0,0,0,1)] select-none active:cursor-grabbing hover:scale-105 transition-transform ${s.bg} ${s.text} ${s.border}`}
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              transform: `rotate(${s.rotation}deg) scale(${s.scale})`,
            }}
          >
            <span>{s.emoji}</span>
            <span>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Main Hero Container */}
      <div className="flex max-w-5xl flex-col items-center text-center relative z-20">
        
        {/* Thought Bubble / Caption Box */}
        <div
          ref={bubbleRef}
          className="relative mb-6 max-w-sm border-3 border-white bg-manga-charcoal px-6 py-4 shadow-[5px_5px_0px_#e50914] md:mb-10"
          style={{ transform: "rotate(-2deg)" }}
        >
          {/* Comic Arrow */}
          <div className="absolute -bottom-3 left-1/2 h-5 w-5 -translate-x-1/2 rotate-45 border-r-3 border-b-3 border-white bg-manga-charcoal"></div>
          <p className="font-mono text-xs md:text-sm text-manga-yellow font-black uppercase tracking-wide">
            {"\"From insight "}<span className="text-manga-red">➔</span>{" impact, designing products that matter.\""}
          </p>
        </div>

        {/* 3D Perspective Skewed Headline */}
        <div
          ref={titleContainerRef}
          className="relative select-none px-4 py-6 cursor-default w-full"
          style={{
            transformStyle: "preserve-3d",
            perspective: "800px",
          }}
        >
          {/* Red Aberration Layer */}
          <span
            ref={redTitleRef}
            className="absolute inset-0 block text-center text-6xl font-black italic tracking-tighter text-manga-red mix-blend-multiply md:text-9xl px-4 py-6"
            style={{
              fontFamily: "var(--font-sans)",
              transform: "translateZ(-15px)",
              WebkitTextStroke: "1px rgba(225, 29, 72, 0.4)",
            }}
          >
            {"HEY, I'M AKASH"}
          </span>

          {/* Yellow Aberration Layer */}
          <span
            ref={blueTitleRef}
            className="absolute inset-0 block text-center text-6xl font-black italic tracking-tighter text-manga-yellow mix-blend-multiply md:text-9xl px-4 py-6"
            style={{
              fontFamily: "var(--font-sans)",
              transform: "translateZ(-30px)",
              WebkitTextStroke: "1px rgba(250, 204, 21, 0.4)",
            }}
          >
            {"HEY, I'M AKASH"}
          </span>

          {/* Main Text Layer */}
          <span
            ref={whiteTitleRef}
            className="relative block text-center text-6xl font-black italic tracking-tighter text-white md:text-9xl"
            style={{
              fontFamily: "var(--font-sans)",
              textShadow: "4px 4px 0px #e50914",
            }}
          >
            {"HEY, I'M AKASH"}
          </span>
        </div>

        {/* Product Designer Yellow Box */}
        <div
          ref={tagRef}
          className="mt-6 inline-block border-2 border-white bg-manga-yellow px-6 py-2 shadow-[4px_4px_0px_#e50914] md:mt-10"
          style={{ transform: "rotate(-3deg)" }}
        >
          <span className="font-mono text-sm font-black tracking-widest text-manga-charcoal md:text-base">
            PRODUCT DESIGNER
          </span>
        </div>
      </div>

      {/* Floating Scroll Down Indicator */}
      <div className="absolute bottom-10 flex flex-col items-center gap-2 animate-bounce opacity-65 select-none">
        <span className="font-mono text-[10px] tracking-widest text-white/50 font-black">{"// SCROLL DOWN"}</span>
        <ArrowDown className="h-4 w-4 text-manga-yellow" />
      </div>
    </section>
  );
}
