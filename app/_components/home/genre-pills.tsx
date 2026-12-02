"use client";

import { useEffect, useRef } from "react";
import { cn } from "../../_lib/utils";
import type { TmdbGenre } from "./media-adapter";

interface GenrePillsProps {
  genres: TmdbGenre[];
  activeGenreId: number | null;
  onSelect: (genre: TmdbGenre | null) => void;
  isLoading?: boolean;
  label?: string;
  /** Quando informado, adiciona uma pílula inicial que limpa a seleção (ex.: "Todos"). */
  allLabel?: string;
  className?: string;
}

const pillClass = (active: boolean) =>
  cn(
    "min-h-11 shrink-0 snap-start whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950",
    active
      ? "border-fg bg-fg text-ink-950"
      : "border-line bg-ink-900 text-fg-muted hover:border-white/20 hover:bg-ink-800 hover:text-fg",
  );

export function GenrePills({
  genres,
  activeGenreId,
  onSelect,
  isLoading = false,
  label = "Filtrar por gênero",
  allLabel,
  className = "rail-inset mb-5",
}: GenrePillsProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Mantém a pílula ativa visível (ex.: /movies?genre=37 aberto direto no mobile).
  useEffect(() => {
    const container = containerRef.current;
    const active = container?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!container || !active) return;
    const start = active.offsetLeft - container.offsetLeft;
    const end = start + active.offsetWidth;
    const padding = 24;
    if (start - padding < container.scrollLeft) {
      container.scrollTo({ left: Math.max(start - padding * 2, 0) });
    } else if (end + padding > container.scrollLeft + container.clientWidth) {
      container.scrollTo({ left: end - container.clientWidth + padding * 2 });
    }
  }, [activeGenreId, isLoading]);

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label={label}
      className={cn("scrollbar-none flex gap-2 overflow-x-auto py-1", className)}
    >
      {isLoading ? (
        Array.from({ length: 8 }).map((_, index) => (
          <span
            key={index}
            aria-hidden="true"
            className="skeleton-ink h-11 w-24 shrink-0 rounded-full"
          />
        ))
      ) : (
        <>
          {allLabel && (
            <button
              type="button"
              aria-pressed={activeGenreId === null}
              onClick={() => onSelect(null)}
              className={pillClass(activeGenreId === null)}
            >
              {allLabel}
            </button>
          )}
          {genres.map((genre) => {
            const isActive = genre.id === activeGenreId;
            return (
              <button
                key={genre.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelect(genre)}
                className={pillClass(isActive)}
              >
                {genre.name}
              </button>
            );
          })}
        </>
      )}
    </div>
  );
}
