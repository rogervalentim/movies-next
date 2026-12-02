import { MovieSkeleton } from "../home/movie-skeleton";
import { glassPanel } from "./detail-styles";
import { cn } from "../../_lib/utils";

/** Skeleton do layout de /movie e /serie: mesmas alturas do Hero e do grid 8/4, para evitar CLS. */
export function MediaDetailsSkeleton() {
  return (
    <div aria-busy="true">
      <span className="sr-only">Carregando detalhes</span>
      <div className="relative bg-ink-950" aria-hidden="true">
        <div className="skeleton-ink absolute inset-0 bg-ink-900" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/60 to-transparent" />
        <div className="page-container relative grid min-h-[620px] items-end gap-8 pb-10 pt-[46vw] min-[430px]:pt-[38vw] sm:pt-56 md:grid-cols-[200px_minmax(0,1fr)] md:pb-14 lg:min-h-[min(86svh,780px)] lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12 lg:pb-16 lg:pt-36">
          <div className="skeleton-ink hidden aspect-[2/3] rounded-[14px] md:block" />
          <div className="space-y-4">
            <div className="skeleton-ink h-7 w-32 rounded-full" />
            <div className="skeleton-ink h-12 w-full max-w-xl rounded-lg sm:h-16" />
            <div className="skeleton-ink h-5 w-64 rounded" />
            <div className="flex gap-2">
              <div className="skeleton-ink h-7 w-20 rounded-full" />
              <div className="skeleton-ink h-7 w-24 rounded-full" />
              <div className="skeleton-ink h-7 w-16 rounded-full" />
            </div>
            <div className="skeleton-ink h-20 w-full max-w-2xl rounded" />
            <div className="flex gap-3">
              <div className="skeleton-ink h-12 w-48 rounded-full" />
              <div className="skeleton-ink h-12 w-36 rounded-full" />
            </div>
          </div>
        </div>
      </div>
      <DetailsBodySkeleton />
    </div>
  );
}

export function DetailsBodySkeleton() {
  return (
    <div className="page-container grid gap-12 py-10 lg:grid-cols-12 lg:gap-10 lg:py-14" aria-hidden="true">
      <div className="space-y-4 lg:col-span-8">
        <div className="skeleton-ink h-7 w-52 rounded" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="w-[34vw] shrink-0 min-[430px]:w-[30vw] sm:w-[148px]">
              <div className="skeleton-ink aspect-[2/3] rounded-[10px]" />
              <div className="skeleton-ink mt-3 h-4 w-4/5 rounded" />
              <div className="skeleton-ink mt-2 h-3 w-3/5 rounded" />
            </div>
          ))}
        </div>
      </div>
      <div className={cn(glassPanel, "space-y-4 p-6 lg:col-span-4")}>
        <div className="skeleton-ink h-6 w-36 rounded" />
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="space-y-2">
            <div className="skeleton-ink h-3 w-24 rounded" />
            <div className="skeleton-ink h-4 w-40 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function PersonDetailsSkeleton() {
  return (
    <div aria-busy="true">
      <span className="sr-only">Carregando perfil</span>
      <div className="page-container grid gap-8 pb-12 pt-28 sm:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-14 lg:pt-36" aria-hidden="true">
        <div className="skeleton-ink aspect-[2/3] w-40 rounded-2xl sm:w-full" />
        <div className="space-y-4">
          <div className="skeleton-ink h-7 w-28 rounded-full" />
          <div className="skeleton-ink h-14 w-full max-w-lg rounded-lg" />
          <div className="flex gap-3">
            <div className="skeleton-ink h-16 w-44 rounded-xl" />
            <div className="skeleton-ink h-16 w-52 rounded-xl" />
          </div>
          <div className="skeleton-ink h-4 w-full max-w-2xl rounded" />
          <div className="skeleton-ink h-4 w-full max-w-2xl rounded" />
          <div className="skeleton-ink h-4 w-3/4 max-w-xl rounded" />
        </div>
      </div>
      <ul className="rail-inset flex gap-3 overflow-hidden pb-2 sm:gap-4" aria-hidden="true">
        <MovieSkeleton />
      </ul>
    </div>
  );
}
