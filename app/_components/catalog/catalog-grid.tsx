import { cn } from "../../_lib/utils";
import type { MediaCardData } from "../home/media-adapter";
import { GRID_COLUMNS_CLASS, MovieCard } from "../home/movie-card";

interface CatalogGridProps {
  items: MediaCardData[];
  isRefreshing: boolean;
  label: string;
}

/** Quantos pôsteres entram com prioridade (≈ primeira dobra no desktop). */
const PRIORITY_COUNT = 6;

export function CatalogGrid({ items, isRefreshing, label }: CatalogGridProps) {
  return (
    <ul
      role="list"
      aria-label={label}
      aria-busy={isRefreshing}
      className={cn(
        GRID_COLUMNS_CLASS,
        "transition-opacity duration-200",
        isRefreshing && "pointer-events-none opacity-50",
      )}
    >
      {items.map((item, index) => (
        <MovieCard
          key={item.id}
          item={item}
          layout="grid"
          priority={index < PRIORITY_COUNT}
        />
      ))}
    </ul>
  );
}
