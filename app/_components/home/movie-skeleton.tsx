import { cn } from "../../_lib/utils";
import { CARD_WIDTH_CLASS, TEXT_BLOCK_CLASS } from "./movie-card";

interface MovieSkeletonProps {
  variant?: "poster" | "ranked" | "hero";
  count?: number;
}

function PosterSkeleton({ ranked }: { ranked: boolean }) {
  return (
    <li className="flex shrink-0 items-end" aria-hidden="true">
      {ranked && (
        <span className="mb-[3.75rem] mr-2 h-24 w-12 rounded-lg bg-ink-800/60 sm:h-32 sm:w-16" />
      )}
      <div className={CARD_WIDTH_CLASS}>
        <div className="skeleton-ink aspect-[2/3] rounded-[10px]" />
        <div className={cn(TEXT_BLOCK_CLASS, "space-y-2")}>
          <div className="skeleton-ink h-4 w-4/5 rounded" />
          <div className="skeleton-ink h-3 w-2/5 rounded" />
        </div>
      </div>
    </li>
  );
}

function HeroSkeleton() {
  return (
    <div
      className="relative h-[78svh] min-h-[560px] w-full bg-ink-900 sm:h-[80svh] lg:h-[88svh] lg:max-h-[820px]"
      aria-hidden="true"
    >
      <div className="skeleton-ink absolute inset-0 bg-ink-900" />
      <div className="page-container absolute inset-x-0 bottom-0 space-y-4 pb-16 lg:pb-24">
        <div className="skeleton-ink h-7 w-44 rounded-full" />
        <div className="skeleton-ink h-12 w-full max-w-xl rounded-lg sm:h-16" />
        <div className="skeleton-ink h-5 w-64 rounded" />
        <div className="skeleton-ink h-16 w-full max-w-2xl rounded" />
        <div className="flex gap-3">
          <div className="skeleton-ink h-12 w-44 rounded-full" />
          <div className="skeleton-ink h-12 w-36 rounded-full" />
        </div>
      </div>
    </div>
  );
}

/** Skeletons com as mesmas dimensões do conteúdo final, para evitar CLS. */
export function MovieSkeleton({ variant = "poster", count = 7 }: MovieSkeletonProps) {
  if (variant === "hero") return <HeroSkeleton />;

  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <PosterSkeleton key={index} ranked={variant === "ranked"} />
      ))}
    </>
  );
}
