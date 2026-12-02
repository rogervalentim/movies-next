import { cn } from "@/app/_lib/utils";
import { GRID_COLUMNS_CLASS, MovieCard } from "@/app/_components/home/movie-card";
import { PersonCard } from "./person-card";
import type { SearchResultItem } from "./search-data";

interface SearchResultsGridProps {
  items: SearchResultItem[];
  isRefreshing: boolean;
  label: string;
  /** Aba "Todos": cada card ganha o selo do seu tipo. */
  showKind: boolean;
}

const PRIORITY_COUNT = 6;

/** Mesma grade do catálogo; filmes e séries usam o MovieCard, pessoas o PersonCard. */
export function SearchResultsGrid({ items, isRefreshing, label, showKind }: SearchResultsGridProps) {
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
      {items.map((item, index) =>
        item.kind === "person" ? (
          <PersonCard
            key={item.key}
            person={item.person}
            priority={index < PRIORITY_COUNT}
            showKind={showKind}
          />
        ) : (
          <MovieCard
            key={item.key}
            item={item.media}
            layout="grid"
            priority={index < PRIORITY_COUNT}
            showMediaType={showKind}
          />
        ),
      )}
    </ul>
  );
}
