import { cn } from "../../_lib/utils";
import type { MediaCardData } from "../home/media-adapter";
import { GRID_COLUMNS_CLASS, MovieCard } from "../home/movie-card";

interface CatalogGridProps {
  items: MediaCardData[];
  isRefreshing: boolean;
  label: string;
  /** Numera os cards (#1, #2…) a partir desta posição. `null` = sem ranking. */
  rankFrom?: number | null;
  /** Selo "Filme"/"Série" no pôster, para listas mistas. */
  showMediaType?: boolean;
}

/** Quantos pôsteres entram com prioridade (≈ primeira dobra no desktop). */
const PRIORITY_COUNT = 6;

export function CatalogGrid({
  items,
  isRefreshing,
  label,
  rankFrom = null,
  showMediaType = false,
}: CatalogGridProps) {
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
          key={`${item.mediaType}-${item.id}`}
          item={item}
          layout="grid"
          rank={rankFrom === null ? undefined : rankFrom + index}
          showMediaType={showMediaType}
          priority={index < PRIORITY_COUNT}
        />
      ))}
    </ul>
  );
}
