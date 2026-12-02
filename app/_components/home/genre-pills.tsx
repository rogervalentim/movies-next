"use client";

import { cn } from "../../_lib/utils";
import type { TmdbGenre } from "./media-adapter";

interface GenrePillsProps {
  genres: TmdbGenre[];
  activeGenreId: number | null;
  onSelect: (genre: TmdbGenre) => void;
  isLoading?: boolean;
  label?: string;
}

export function GenrePills({
  genres,
  activeGenreId,
  onSelect,
  isLoading = false,
  label = "Filtrar por gênero",
}: GenrePillsProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="rail-inset scrollbar-none mb-5 flex gap-2 overflow-x-auto py-1"
    >
      {isLoading
        ? Array.from({ length: 8 }).map((_, index) => (
            <span
              key={index}
              aria-hidden="true"
              className="skeleton-ink h-11 w-24 shrink-0 rounded-full"
            />
          ))
        : genres.map((genre) => {
            const isActive = genre.id === activeGenreId;
            return (
              <button
                key={genre.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelect(genre)}
                className={cn(
                  "min-h-11 shrink-0 whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950",
                  isActive
                    ? "border-fg bg-fg text-ink-950"
                    : "border-line bg-ink-900 text-fg-muted hover:border-white/20 hover:bg-ink-800 hover:text-fg",
                )}
              >
                {genre.name}
              </button>
            );
          })}
    </div>
  );
}
