"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ParticleField from "@/components/ParticleField";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Multiverse from "@/components/Multiverse";
import ArcTimeline from "@/components/ArcTimeline";
import AboutMe from "@/components/AboutMe";
import Footer from "@/components/Footer";

import { trackClick } from "@/utils/track";

export default function Home() {
  useEffect(() => {
    // Register GSAP ScrollTrigger plugin
    gsap.registerPlugin(ScrollTrigger);

    // Initialize Lenis smooth scroll
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
    });

    // Synchronize Lenis scrolling with GSAP ScrollTrigger
    lenis.on("scroll", ScrollTrigger.update);

    // Connect Lenis frame updates to GSAP ticker
    const gsapTicker = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(gsapTicker);

    // Optimize GSAP ScrollTrigger
    gsap.ticker.lagSmoothing(0);

    // Track page views and heartbeats for engagement metrics
    trackClick("page_view", "Portfolio Landing Page");
    const intervals = [10, 30, 60, 120, 240, 480]; // seconds
    const timers = intervals.map(sec => 
      setTimeout(() => {
        trackClick("heartbeat", `Session Heartbeat ${sec}s`);
      }, sec * 1000)
    );

    return () => {
      lenis.destroy();
      gsap.ticker.remove(gsapTicker);
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
      timers.forEach(t => clearTimeout(t));
    };
  }, []);

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-manga-black selection:bg-manga-red selection:text-white">
      {/* Global Background Particle Field */}
      <ParticleField />
      
      {/* Navigation menu */}
      <Navbar />
      
      {/* Content Sections */}
      <Hero />
      <Multiverse />
      <ArcTimeline />
      <AboutMe />
      <Footer />
    </main>
  );
}
