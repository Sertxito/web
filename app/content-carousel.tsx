"use client";

import { useId, useRef } from "react";

export function ContentCarousel({ title, children }: { title: string; children: React.ReactNode }) {
  const id = useId();
  const track = useRef<HTMLUListElement>(null);

  function move(direction: number) {
    const element = track.current;
    if (!element) return;
    const cards = Array.from(element.children);
    const first = cards[0];
    const second = cards[1];
    if (!first || !second) return;
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    const end = element.scrollWidth - element.clientWidth;
    const atEnd = element.scrollLeft >= end - 2;
    const atStart = element.scrollLeft <= 2;
    const left = direction > 0 && atEnd ? 0 : direction < 0 && atStart ? end : element.scrollLeft + direction * step;
    element.scrollTo({ left, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return (
    <div className="content-carousel" role="region" aria-label={`Carrusel de ${title}`} aria-roledescription="carrusel">
      <ul className="carousel-track" id={id} ref={track} tabIndex={0} aria-label={`Elementos de ${title}`}>{children}</ul>
      <button type="button" className="carousel-arrow carousel-previous" aria-controls={id} aria-label={`Anterior en ${title}`} onClick={() => move(-1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg></button>
      <button type="button" className="carousel-arrow carousel-next" aria-controls={id} aria-label={`Siguiente en ${title}`} onClick={() => move(1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg></button>
    </div>
  );
}
