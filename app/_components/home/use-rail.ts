"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Estado dos controles de um trilho horizontal (funciona mesmo se o elemento montar depois). */
export function useRail(contentKey: unknown) {
  const [element, setElement] = useState<HTMLUListElement | null>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const frame = useRef<number>();

  const update = useCallback(() => {
    if (!element) return;
    const { scrollLeft, scrollWidth, clientWidth } = element;
    const maxScroll = Math.max(scrollWidth - clientWidth, 0);
    setCanScrollPrev(scrollLeft > 4);
    setCanScrollNext(scrollLeft < maxScroll - 4);
  }, [element]);

  useEffect(() => {
    if (!element) return;
    const onScroll = () => {
      if (frame.current) cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(update);
    };
    element.addEventListener("scroll", onScroll, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    update();
    return () => {
      element.removeEventListener("scroll", onScroll);
      observer.disconnect();
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [element, update]);

  // O conteúdo mudou (carregou, trocou de gênero): recalcula e volta ao início.
  useEffect(() => {
    if (!element) return;
    element.scrollTo({ left: 0 });
    update();
  }, [contentKey, element, update]);

  const scrollByPage = useCallback(
    (direction: -1 | 1) => {
      if (!element) return;
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      element.scrollBy({
        left: direction * element.clientWidth * 0.85,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    },
    [element],
  );

  return {
    ref: setElement,
    canScrollPrev,
    canScrollNext,
    scrollPrev: () => scrollByPage(-1),
    scrollNext: () => scrollByPage(1),
  };
}
