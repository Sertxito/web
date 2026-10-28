"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function StickyHeader({ home, children }: { home: boolean; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = ref.current;
    if (!header) return;

    const updateHeight = () => {
      document.documentElement.style.setProperty("--header-height", `${header.getBoundingClientRect().height}px`);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(header);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--header-height");
    };
  }, []);

  return <header ref={ref} className="site-header shell" id={home ? "inicio" : undefined}>{children}</header>;
}
