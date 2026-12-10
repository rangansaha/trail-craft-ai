"use client";

import { useEffect, useRef } from "react";

type Ripple = {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  maxRadius: number;
};

export default function CursorWave() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(pointer: coarse)").matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    function resize() {
      if (!canvas || !ctx) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    const ripples: Ripple[] = [];
    let lastX = -999;
    let lastY = -999;

    function handlePointerMove(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      if (dist < 22) return;
      lastX = e.clientX;
      lastY = e.clientY;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        age: 0,
        maxAge: 0.65,
        maxRadius: 28,
      });
      if (ripples.length > 24) {
        ripples.shift();
      }
    }

    function handlePointerDown(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        age: 0,
        maxAge: 0.75,
        maxRadius: 42,
      });
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    function draw(now: number) {
      rafId = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.age += dt;
        if (r.age >= r.maxAge) {
          ripples.splice(i, 1);
          continue;
        }

        const p = r.age / r.maxAge;
        const ease = 1 - Math.pow(1 - p, 2);
        const radius = 3 + ease * r.maxRadius;
        const alpha = (1 - p) * 0.42;

        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 168, 76, ${alpha})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30"
    />
  );
}

