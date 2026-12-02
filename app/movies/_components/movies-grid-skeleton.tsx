import { cn } from "../../_lib/utils";
import { GRID_COLUMNS_CLASS, TEXT_BLOCK_CLASS } from "../../_components/home/movie-card";

interface MoviesGridSkeletonProps {
  count?: number;
}

/** Mesmas colunas, proporção 2:3 e bloco de texto dos cards reais: zero layout shift. */
export function MoviesGridSkeleton({ count = 18 }: MoviesGridSkeletonProps) {
  return (
    <div aria-busy="true">
      <span className="sr-only">Carregando filmes</span>
      <ul role="list" aria-hidden="true" className={GRID_COLUMNS_CLASS}>
        {Array.from({ length: count }).map((_, index) => (
          <li key={index} className="min-w-0">
            <div className="skeleton-ink aspect-[2/3] rounded-[10px]" />
            <div className={cn(TEXT_BLOCK_CLASS, "space-y-2")}>
              <div className="skeleton-ink h-4 w-4/5 rounded" />
              <div className="skeleton-ink h-3 w-2/5 rounded" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
