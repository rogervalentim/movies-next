"use client";

import { type RefObject, useEffect, useRef } from "react";

/**
 * Ao trocar de página (links com `scroll={false}`), leva o topo dos resultados
 * para logo abaixo da barra sticky, mas só se o usuário já tiver rolado além dele.
 */
export function usePageScroll(page: number, resultsRef: RefObject<HTMLElement>) {
  const previousPage = useRef(page);
  useEffect(() => {
    if (previousPage.current === page) return;
    previousPage.current = page;
    const results = resultsRef.current;
    if (!results || results.getBoundingClientRect().top >= 0) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    results.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }, [page, resultsRef]);
}
