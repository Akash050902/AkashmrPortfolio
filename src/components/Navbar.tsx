"use client";

import { useState, useRef, useEffect } from "react";
import { trackClick } from "@/utils/track";
import gsap from "gsap";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "ORIGIN STORY", href: "#hero" },
  { label: "MULTIVERSE", href: "#multiverse" },
  { label: "THE ARC", href: "#arc" },
  { label: "BEHIND THE MASK", href: "#about" },
  { label: "INTEL!", href: "https://drive.google.com/file/d/17SLk66ofPGBJSHE32vgrpzHRZ95NhUQw/view?usp=sharing" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const menuPanelsRef = useRef<HTMLDivElement[]>([]);

  // Scroll active section tracking via IntersectionObserver
  useEffect(() => {
    const sections = ["hero", "multiverse", "arc", "about", "footer"];
    
    const observerOptions = {
      root: null,
      rootMargin: "-25% 0px -55% 0px", // Detects when the section occupies the viewport center
      threshold: 0,
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      sections.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.unobserve(el);
      });
    };
  }, []);

  const toggleMobileMenu = () => {
    const menu = mobileMenuRef.current;
    if (!menu) return;

    if (!isOpen) {
      setIsOpen(true);
      gsap.to(menu, { display: "flex", opacity: 1, duration: 0.2 });
      
      menuPanelsRef.current.forEach((panel, i) => {
        if (!panel) return;
        gsap.fromTo(
          panel,
          { skewX: i % 2 === 0 ? -15 : 15, x: i % 2 === 0 ? "-100%" : "100%" },
          {
            skewX: 0,
            x: "0%",
            duration: 0.6,
            delay: i * 0.08,
            ease: "power4.out",
          }
        );
      });

      gsap.fromTo(
        ".mobile-nav-link",
        { opacity: 0, y: 30, skewY: -5 },
        {
          opacity: 1,
          y: 0,
          skewY: 0,
          duration: 0.4,
          delay: 0.3,
          stagger: 0.05,
          ease: "back.out(2)",
        }
      );
    } else {
      menuPanelsRef.current.forEach((panel, i) => {
        if (!panel) return;
        gsap.to(panel, {
          x: i % 2 === 0 ? "-100%" : "100%",
          duration: 0.4,
          ease: "power2.in",
        });
      });

      gsap.to(menu, {
        opacity: 0,
        duration: 0.3,
        delay: 0.2,
        onComplete: () => setIsOpen(false),
      });
    }
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("http")) {
      if (isOpen) {
        toggleMobileMenu();
      }
      trackClick("resume_click", "Google Drive Resume");
      return;
    }
    e.preventDefault();
    if (isOpen) {
      toggleMobileMenu();
    }
    
    const target = document.getElementById(href.substring(1));
    if (target) {
      // Offset scrolling slightly to account for the top sticky navbar
      const yOffset = -90;
      const y = target.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <>
      {/* Desktop Navigation (Top floating pill) */}
      <nav className="fixed top-6 left-1/2 z-50 hidden -translate-x-1/2 items-center justify-center md:flex">
        <div className="flex items-center gap-2 border-2 border-white bg-manga-charcoal/90 p-2 shadow-[6px_6px_0px_rgba(0,0,0,1)]">
          {NAV_ITEMS.map((item) => {
            const isExternal = item.href.startsWith("http");
            if (isExternal) {
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => handleLinkClick(e, item.href)}
                  className="group relative flex items-center justify-center overflow-hidden border-2 border-white bg-manga-red text-white px-5 py-2 text-[10px] font-black tracking-widest transition-all duration-300 select-none w-28 hover:w-36 hover:bg-white hover:text-manga-black hover:skew-x-3 hover:border-manga-black shadow-[4px_4px_0px_rgba(0,0,0,1)]"
                >
                  {/* Default text */}
                  <span className="transition-all duration-300 group-hover:-translate-x-10 group-hover:opacity-0">
                    {item.label}
                  </span>
                  
                  {/* Hover "Resume" text - slides in */}
                  <span className="absolute font-mono font-black uppercase text-manga-black opacity-0 translate-x-10 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 whitespace-nowrap">
                    RESUME
                  </span>
                </a>
              );
            }

            const sectionId = item.href.substring(1);
            const isActive = activeSection === sectionId;
            return (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                className={`hover-jitter px-5 py-2 text-[10px] font-black tracking-widest transition-all duration-200 select-none ${
                  isActive
                    ? "bg-manga-yellow text-manga-black skew-x-3 font-bold border-2 border-manga-black"
                    : "text-white/80 hover:bg-manga-red hover:text-white"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </div>
      </nav>

      {/* Mobile Sticky Button (Top Right) */}
      <button
        onClick={toggleMobileMenu}
        className="fixed top-6 right-6 z-[100] flex h-12 w-12 items-center justify-center border-2 border-manga-red bg-manga-charcoal shadow-[4px_4px_0px_#000] transition-all duration-300 hover:scale-105 active:scale-95 md:hidden"
        style={{
          transform: "rotate(-5deg) skew(-5deg)",
        }}
      >
        {isOpen ? (
          <X className="h-6 w-6 text-manga-yellow animate-pulse" />
        ) : (
          <Menu className="h-6 w-6 text-manga-yellow" />
        )}
      </button>

      {/* Mobile Fullscreen Comic Menu Overlay */}
      <div
        ref={mobileMenuRef}
        className="fixed inset-0 z-[90] hidden h-screen w-screen flex-col items-center justify-center bg-black/80 backdrop-blur-sm"
        style={{ opacity: 0 }}
      >
        {/* Dynamic sliding diagonal panels */}
        <div className="absolute inset-0 flex flex-col pointer-events-none">
          <div
            ref={(el) => { if (el) menuPanelsRef.current[0] = el; }}
            className="h-1/2 w-full bg-gradient-to-r from-manga-charcoal to-manga-black border-b border-manga-red"
          ></div>
          <div
            ref={(el) => { if (el) menuPanelsRef.current[1] = el; }}
            className="h-1/2 w-full bg-gradient-to-r from-manga-black to-manga-charcoal"
          ></div>
        </div>

        {/* Navigation Content */}
        <div className="relative z-10 flex flex-col items-center gap-8">
          <div 
            className="mb-4 text-xs font-mono tracking-widest text-manga-yellow uppercase"
            style={{ textShadow: "0 0 5px rgba(255,204,0,0.4)" }}
          >
            {"// SELECT YOUR PATH"}
          </div>
          {NAV_ITEMS.map((item) => {
            const isExternal = item.href.startsWith("http");
            const sectionId = isExternal ? "" : item.href.substring(1);
            const isActive = activeSection === sectionId;
            return (
              <a
                key={item.label}
                href={item.href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                onClick={(e) => handleLinkClick(e, item.href)}
                className={`mobile-nav-link text-3xl font-black italic tracking-tighter hover-jitter transition-colors ${
                  isActive ? "text-manga-yellow" : "text-white"
                }`}
                style={{
                  textShadow: `3px 3px 0px ${isActive ? "#e50914" : "#000"}`,
                }}
              >
                {isExternal ? "RESUME 📄" : item.label}
              </a>
            );
          })}
        </div>
      </div>
    </>
  );
}
