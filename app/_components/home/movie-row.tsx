"use client";

import { type ReactNode, useId } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../_lib/utils";
import type { MediaCardData, MediaType } from "./media-adapter";
import { MovieCard } from "./movie-card";
import { MovieSkeleton } from "./movie-skeleton";
import { useMediaList } from "./use-tmdb";
import { useRail } from "./use-rail";

type RailVariant = "poster" | "ranked";

interface MovieRailProps {
  title: string;
  description?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  items: MediaCardData[] | undefined;
  isLoading: boolean;
  isError: boolean;
  isRefreshing?: boolean;
  onRetry: () => void;
  variant?: RailVariant;
  emptyMessage?: string;
  /** Conteúdo entre o cabeçalho e o trilho (ex.: GenrePills). */
  toolbar?: ReactNode;
  /** Exibe "Filme"/"Série" em cada card (trilhos com tipos misturados). */
  showMediaType?: boolean;
  /** id da seção, para âncoras. */
  sectionId?: string;
}

const controlClass =
  "grid size-11 place-items-center rounded-full border border-line bg-ink-900/70 text-fg backdrop-blur-md transition hover:border-white/20 hover:bg-ink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-ink-900/70";

/** Seção de conteúdo apresentacional: cabeçalho, controles e trilho rolável. */
export function MovieRail({
  title,
  description,
  viewAllHref,
  viewAllLabel = "Ver todos",
  items,
  isLoading,
  isError,
  isRefreshing = false,
  onRetry,
  variant = "poster",
  emptyMessage = "Nada por aqui no momento.",
  toolbar,
  showMediaType = false,
  sectionId,
}: MovieRailProps) {
  const headingId = useId();
  const rail = useRail(items);
  const hasItems = !!items && items.length > 0;

  return (
    <section id={sectionId} aria-labelledby={headingId} className="relative scroll-mt-24">
      <div className="page-container mb-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2
            id={headingId}
            className="font-display text-[1.375rem] font-semibold leading-[1.15] tracking-[-0.015em] text-fg sm:text-[1.75rem]"
          >
            {title}
          </h2>
          {description && (
            <p className="mt-1 max-w-[60ch] text-sm text-fg-muted">{description}</p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {hasItems && (
            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                className={controlClass}
                onClick={rail.scrollPrev}
                disabled={!rail.canScrollPrev}
                aria-label={`Rolar ${title} para a esquerda`}
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                className={controlClass}
                onClick={rail.scrollNext}
                disabled={!rail.canScrollNext}
                aria-label={`Rolar ${title} para a direita`}
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </div>
          )}
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-fg-muted transition hover:bg-ink-800 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              aria-label={`${viewAllLabel}: ${title}`}
            >
              <span className="hidden min-[400px]:inline">{viewAllLabel}</span>
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {toolbar}

      {isError && !hasItems ? (
        <div className="page-container">
          <div className="flex min-h-48 flex-col items-start justify-center rounded-2xl border border-line bg-ink-900 p-6 sm:p-8">
            <p className="font-semibold text-fg">
              Não foi possível carregar {title}.
            </p>
            <p className="mt-1 text-sm text-fg-muted">
              Verifique sua conexão e tente de novo.
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex min-h-11 items-center rounded-full border border-line bg-ink-800 px-5 text-sm font-semibold text-fg transition hover:bg-ink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Tentar novamente
            </button>
          </div>
        </div>
      ) : !isLoading && !hasItems ? (
        <div className="page-container">
          <p className="flex min-h-48 items-center rounded-2xl border border-dashed border-line px-6 text-fg-muted">
            {emptyMessage}
          </p>
        </div>
      ) : (
        <ul
          ref={rail.ref}
          role="list"
          aria-label={title}
          aria-busy={isLoading || isRefreshing}
          tabIndex={0}
          className={cn(
            "rail-inset scrollbar-none flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 pt-1 outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/60 sm:gap-4",
            isRefreshing && "opacity-60",
          )}
        >
          {isLoading || !items ? (
            <MovieSkeleton variant={variant} />
          ) : (
            items.map((item, index) => (
              <MovieCard
                key={`${item.mediaType}-${item.id}`}
                item={item}
                rank={variant === "ranked" ? index + 1 : undefined}
                showMediaType={showMediaType}
              />
            ))
          )}
        </ul>
      )}
      {isLoading && <span className="sr-only">Carregando {title}</span>}
    </section>
  );
}

interface MovieRowProps {
  title: string;
  description?: string;
  endpoint: string;
  mediaType: MediaType;
  params?: Record<string, string>;
  viewAllHref?: string;
  viewAllLabel?: string;
  variant?: RailVariant;
  limit?: number;
}

/** Trilho conectado a um endpoint de lista do TMDB. */
export function MovieRow({
  endpoint,
  mediaType,
  params,
  limit,
  variant = "poster",
  ...railProps
}: MovieRowProps) {
  const query = useMediaList(endpoint, mediaType, {
    params,
    limit: limit ?? (variant === "ranked" ? 10 : 20),
  });

  return (
    <MovieRail
      {...railProps}
      variant={variant}
      items={query.data}
      isLoading={query.isPending}
      isError={query.isError}
      onRetry={() => void query.refetch()}
    />
  );
}
