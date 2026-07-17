"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const COMIC_WORDS = ["TAP!", "CLICK!", "OOH!", "DESIGN!", "BOOM!", "AHA!", "BAM!"];

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [word, setWord] = useState("");
  const [showWord, setShowWord] = useState(false);

  useEffect(() => {
    const cursor = cursorRef.current;
    const ring = ringRef.current;
    if (!cursor || !ring) return;

    // Set cursor class on body
    document.body.classList.add("custom-cursor-active");

    // Use GSAP quickTo for ultra-smooth 60fps tracking
    const xToCursor = gsap.quickTo(cursor, "x", { duration: 0.1, ease: "power3.out" });
    const yToCursor = gsap.quickTo(cursor, "y", { duration: 0.1, ease: "power3.out" });
    
    const xToRing = gsap.quickTo(ring, "x", { duration: 0.25, ease: "power3.out" });
    const yToRing = gsap.quickTo(ring, "y", { duration: 0.25, ease: "power3.out" });

    // Center offset adjustments
    const onMouseMove = (e: MouseEvent) => {
      xToCursor(e.clientX - 6);
      yToCursor(e.clientY - 6);
      xToRing(e.clientX - 20);
      yToRing(e.clientY - 20);

      if (textRef.current) {
        gsap.set(textRef.current, {
          x: e.clientX + 22,
          y: e.clientY - 22,
        });
      }
    };

    window.addEventListener("mousemove", onMouseMove);

    // Hover effect handlers
    const onMouseEnterInteractive = () => {
      gsap.to(ring, {
        scale: 1.4,
        borderColor: "#0c0c0d",
        borderWidth: "3px",
        backgroundColor: "rgba(250, 204, 21, 0.3)", // Transparent Yellow
        duration: 0.2,
      });
      gsap.to(cursor, {
        backgroundColor: "#ea580c", // Orange
        scale: 1.4,
        duration: 0.2,
      });

      // Random comic word flash
      const randomWord = COMIC_WORDS[Math.floor(Math.random() * COMIC_WORDS.length)];
      setWord(randomWord);
      setShowWord(true);
      
      // Animate text popup
      if (textRef.current) {
        gsap.fromTo(textRef.current, 
          { scale: 0, rotate: -15, opacity: 0 },
          { scale: 1, rotate: 8, opacity: 1, duration: 0.3, ease: "back.out(2)" }
        );
      }
    };

    const onMouseLeaveInteractive = () => {
      gsap.to(ring, {
        scale: 1,
        borderColor: "#0c0c0d",
        borderWidth: "2px",
        backgroundColor: "transparent",
        duration: 0.2,
      });
      gsap.to(cursor, {
        backgroundColor: "#e11d48", // Comic Red
        scale: 1,
        duration: 0.2,
      });
      
      setShowWord(false);
    };

    // Attach listeners to all buttons, links, and interactive elements
    const addListeners = () => {
      const interactives = document.querySelectorAll("a, button, [role='button'], input, textarea, .interactive-hover");
      interactives.forEach((el) => {
        el.addEventListener("mouseenter", onMouseEnterInteractive);
        el.addEventListener("mouseleave", onMouseLeaveInteractive);
      });
    };

    addListeners();

    // Re-bind when DOM changes (helpful for dynamically loaded content)
    const observer = new MutationObserver(addListeners);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", onMouseMove);
      observer.disconnect();
      const interactives = document.querySelectorAll("a, button, [role='button'], input, textarea, .interactive-hover");
      interactives.forEach((el) => {
        el.removeEventListener("mouseenter", onMouseEnterInteractive);
        el.removeEventListener("mouseleave", onMouseLeaveInteractive);
      });
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] hidden md:block">
      {/* Outer crosshair ring */}
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-10 w-10 rounded-full border-2 border-manga-black transition-transform"
      >
        {/* Crosshair ticks */}
        <div className="absolute left-1/2 top-0 h-1.5 w-0.5 -translate-x-1/2 bg-manga-black"></div>
        <div className="absolute bottom-0 left-1/2 h-1.5 w-0.5 -translate-x-1/2 bg-manga-black"></div>
        <div className="absolute left-0 top-1/2 h-0.5 w-1.5 -translate-y-1/2 bg-manga-black"></div>
        <div className="absolute right-0 top-1/2 h-0.5 w-1.5 -translate-y-1/2 bg-manga-black"></div>
      </div>

      {/* Inner solid dot */}
      <div
        ref={cursorRef}
        className="fixed left-0 top-0 h-3 w-3 rounded-full bg-manga-red"
      ></div>

      {/* Comic bubble text on hover */}
      {showWord && (
        <div
          ref={textRef}
          className="fixed left-0 top-0 select-none rounded border-2 border-manga-black bg-white px-2 py-0.5 font-mono text-[10px] font-black italic tracking-tighter text-manga-black shadow-[2.5px_2.5px_0px_#0c0c0d]"
          style={{
            transform: "rotate(8deg)",
            fontFamily: "--font-mono",
          }}
        >
          {word}
        </div>
      )}
    </div>
  );
}
