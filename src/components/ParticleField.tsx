"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  type: "box" | "node" | "cursor" | "diamond";
  angle: number;
  rotationSpeed: number;
  opacity: number;
  color: string;
}

export default function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    const colors = ["#e11d48", "#ea580c", "#0c0c0d"];

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    const initParticles = () => {
      const particleCount = Math.min(40, Math.floor((canvas.width * canvas.height) / 30000));
      particles = [];

      for (let i = 0; i < particleCount; i++) {
        const types: Particle["type"][] = ["box", "node", "cursor", "diamond"];
        const type = types[Math.floor(Math.random() * types.length)];
        
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          // Weightless slow drifting velocity
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.7) * 0.4, // Drift slightly upward (anti-gravity)
          size: Math.random() * 15 + 8,
          type,
          angle: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.01,
          opacity: Math.random() * 0.2 + 0.1, // Subtle overlay
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
    };

    const drawCursorShape = (c: CanvasRenderingContext2D, size: number) => {
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(size, size * 0.5);
      c.lineTo(size * 0.5, size * 0.6);
      c.lineTo(size * 0.8, size);
      c.lineTo(size * 0.6, size * 1.1);
      c.lineTo(size * 0.3, size * 0.7);
      c.closePath();
      c.stroke();
    };

    const drawDiamondShape = (c: CanvasRenderingContext2D, size: number) => {
      c.beginPath();
      c.moveTo(0, -size);
      c.lineTo(size * 0.7, 0);
      c.lineTo(0, size);
      c.lineTo(-size * 0.7, 0);
      c.closePath();
      c.stroke();
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const mouse = mouseRef.current;

      particles.forEach((p) => {
        // Anti-gravity float & boundary checks
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.rotationSpeed;

        // Repel from mouse cursor
        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 150) {
            const force = (150 - dist) / 150;
            // Push away
            p.x += (dx / dist) * force * 1.5;
            p.y += (dy / dist) * force * 1.5;
          }
        }

        // Loop screen edges (anti-gravity wrap around)
        if (p.x < -p.size * 2) p.x = canvas.width + p.size;
        if (p.x > canvas.width + p.size * 2) p.x = -p.size;
        if (p.y < -p.size * 2) p.y = canvas.height + p.size;
        if (p.y > canvas.height + p.size * 2) p.y = -p.size;

        // Draw particle
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1;
        ctx.globalAlpha = p.opacity;

        // Render wireframe shape based on type
        switch (p.type) {
          case "box":
            // Wireframe wire/node box
            ctx.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size);
            // Small anchor points in corners
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2 - 1.5, -p.size / 2 - 1.5, 3, 3);
            ctx.fillRect(p.size / 2 - 1.5, -p.size / 2 - 1.5, 3, 3);
            ctx.fillRect(-p.size / 2 - 1.5, p.size / 2 - 1.5, 3, 3);
            ctx.fillRect(p.size / 2 - 1.5, p.size / 2 - 1.5, 3, 3);
            break;
          case "node":
            // Wireframe vector circle with center dot
            ctx.beginPath();
            ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(0, 0, 2, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
            break;
          case "cursor":
            drawCursorShape(ctx, p.size);
            break;
          case "diamond":
            drawDiamondShape(ctx, p.size);
            break;
        }

        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    animate();

    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.active = true;
    };

    const onMouseLeave = () => {
      mouseRef.current.active = false;
    };

    window.addEventListener("mousemove", onMouseMove);
    document.body.addEventListener("mouseleave", onMouseLeave);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("mousemove", onMouseMove);
      document.body.removeEventListener("mouseleave", onMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full bg-transparent"
    />
  );
}
