"use client";

import { useEffect, useRef } from "react";

export function AnimatedMetric({ value }: { value: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;
    const match = /^\+(\d+)(?:,(\d+))?(k?)$/.exec(value);
    if (!element || !match || !("IntersectionObserver" in window)) return;

    const decimals = match[2]?.length ?? 0;
    const scale = 10 ** decimals;
    const target = Number(match[1]) * scale + Number(match[2] ?? 0);
    const suffix = match[3];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let started = false;
    let startTime: number | undefined;

    function finish() {
      cancelAnimationFrame(frame);
      if (element) element.textContent = value;
    }

    function animate(time: number) {
      if (!element) return;
      startTime ??= time;
      const progress = Math.min((time - startTime) / 1400, 1);
      const amount = Math.floor(target * (1 - (1 - progress) ** 3));
      const number = (amount / scale).toFixed(decimals).replace(".", ",");
      element.textContent = `+${number}${suffix}`;
      if (progress < 1) frame = requestAnimationFrame(animate);
      else element.textContent = value;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started) return;
      started = true;
      observer.disconnect();
      if (!motion.matches) frame = requestAnimationFrame(animate);
    }, { threshold: 0.3 });

    function handleMotionChange() {
      if (motion.matches) finish();
    }

    motion.addEventListener("change", handleMotionChange);
    observer.observe(element);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", handleMotionChange);
      finish();
    };
  }, [value]);

  return <strong ref={ref} aria-label={value}>{value}</strong>;
}
