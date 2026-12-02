"use client";

import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { Info, Play, RotateCcw, Star } from "lucide-react";
import { cn } from "../../_lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { type MediaType, formatRating, tmdbImage } from "./media-adapter";
import { MovieSkeleton } from "./movie-skeleton";
import { useGenres, useMediaList, useTrailer } from "./use-tmdb";

interface HeroBannerProps {
  /** Mesmo contrato do Hero antigo: "movie" | "tv". */
  contentType: MediaType | string;
  maxItems?: number;
}

const primaryCta =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-fg px-6 text-[0.9375rem] font-semibold text-ink-950 transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 active:scale-[0.98]";
const secondaryCta =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-6 text-[0.9375rem] font-semibold text-fg backdrop-blur-md transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 active:scale-[0.98]";

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function HeroBanner({ contentType, maxItems = 5 }: HeroBannerProps) {
  const mediaType: MediaType = contentType === "tv" ? "tv" : "movie";
  const listQuery = useMediaList(`trending/${mediaType}/day`, mediaType);
  const genresQuery = useGenres(mediaType);

  const items = useMemo(
    () => (listQuery.data ?? []).filter((item) => item.backdropPath).slice(0, maxItems),
    [listQuery.data, maxItems],
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const active = items[activeIndex] ?? items[0];
  const trailerQuery = useTrailer(mediaType, active?.id);
  const trailer = trailerQuery.data ?? null;

  const activeGenres = useMemo(() => {
    if (!active) return [];
    const genres = genresQuery.data ?? [];
    return active.genreIds
      .map((id) => genres.find((genre) => genre.id === id)?.name)
      .filter((name): name is string => Boolean(name))
      .slice(0, 3);
  }, [active, genresQuery.data]);

  const goTo = useCallback(
    (index: number, focus = false) => {
      if (items.length === 0) return;
      const next = (index + items.length) % items.length;
      setActiveIndex(next);
      if (focus) tabRefs.current[next]?.focus();
    },
    [items.length],
  );

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeIndex + 1, true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeIndex - 1, true);
    }
  };

  const autoplay = !reducedMotion && items.length > 1;

  if (listQuery.isPending) {
    return (
      <>
        <MovieSkeleton variant="hero" />
        <span className="sr-only">Carregando destaques</span>
      </>
    );
  }

  if (listQuery.isError || !active) {
    return (
      <section className="flex min-h-[560px] items-end bg-ink-900 pb-16 pt-32">
        <div className="page-container">
          <h1 className="font-display text-3xl font-semibold text-fg sm:text-4xl">
            Os destaques não carregaram.
          </h1>
          <p className="mt-2 max-w-md text-fg-muted">
            A conexão com o catálogo falhou. Tente de novo em instantes.
          </p>
          <button
            type="button"
            className={cn(secondaryCta, "mt-6")}
            onClick={() => void listQuery.refetch()}
          >
            <RotateCcw className="size-4" aria-hidden="true" /> Tentar novamente
          </button>
        </div>
      </section>
    );
  }

  const panelId = "hero-panel";

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Destaques do dia"
      className="relative isolate h-[78svh] min-h-[560px] overflow-hidden bg-ink-950 sm:h-[80svh] lg:h-[88svh] lg:max-h-[820px]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      {/* Imagem: a única fonte de luz forte da página. */}
      {active.backdropPath && (
        <Image
          key={active.id}
          src={tmdbImage(active.backdropPath, "w1280")}
          alt=""
          fill
          priority={activeIndex === 0}
          sizes="100vw"
          className="-z-10 object-cover object-[65%_20%] motion-safe:animate-in motion-safe:fade-in motion-safe:duration-700"
        />
      )}
      {/* Gradientes de legibilidade */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-ink-950 via-ink-950/70 to-ink-950/10 lg:via-ink-950/20 lg:to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-ink-950 via-ink-950/75 to-transparent lg:block lg:w-[75%]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-ink-950/70 to-transparent"
      />

      <div className="page-container flex h-full flex-col justify-end pb-10 sm:pb-14 lg:flex-row lg:items-end lg:justify-between lg:gap-12 lg:pb-20">
        <div
          id={panelId}
          role="tabpanel"
          aria-live={autoplay && !isPaused ? "off" : "polite"}
          className="max-w-2xl"
        >
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-ink-950/50 px-3 py-1.5 text-[0.8125rem] font-medium text-fg backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
            Em alta hoje no CineVerse
          </p>

          <h1 className="max-w-[14ch] text-balance font-display text-[clamp(2.5rem,6vw,5rem)] font-bold leading-[0.95] tracking-[-0.03em] text-fg [text-shadow:0_2px_24px_rgb(0_0_0/0.45)]">
            {active.title}
          </h1>

          <ul className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.875rem] font-medium tabular-nums text-fg">
            {active.rating !== null && (
              <li className="inline-flex items-center gap-1.5 text-marquee">
                <Star className="size-4 fill-current" aria-hidden="true" />
                <span>
                  {formatRating(active.rating)}
                  <span className="sr-only"> de 10</span>
                </span>
              </li>
            )}
            {active.year && <li>{active.year}</li>}
            {activeGenres.map((genre) => (
              <li key={genre} className="text-fg-muted">
                {genre}
              </li>
            ))}
          </ul>

          <p className="mt-4 max-w-[58ch] text-[1rem] leading-relaxed text-fg/90 line-clamp-3 sm:text-[1.0625rem]">
            {active.overview || "A sinopse deste título ainda não está disponível."}
          </p>

          <div className="mt-7 flex flex-col gap-3 min-[460px]:flex-row">
            {trailer && (
              <Dialog>
                <DialogTrigger asChild>
                  <button type="button" className={primaryCta}>
                    <Play className="size-4 fill-current" aria-hidden="true" />
                    Assistir trailer
                    <span className="sr-only"> de {active.title}</span>
                  </button>
                </DialogTrigger>
                <DialogContent className="w-[calc(100%_-_2rem)] max-w-5xl border-line bg-ink-900 p-2 sm:p-3">
                  <DialogHeader className="sr-only">
                    <DialogTitle>Trailer de {active.title}</DialogTitle>
                  </DialogHeader>
                  <div className="aspect-video overflow-hidden rounded-xl bg-black">
                    <iframe
                      title={`Trailer de ${active.title}`}
                      src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1`}
                      className="h-full w-full border-0"
                      allow="autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </DialogContent>
              </Dialog>
            )}
            <Link href={active.href} className={trailer ? secondaryCta : primaryCta}>
              <Info className="size-4" aria-hidden="true" />
              Ver detalhes
              <span className="sr-only"> de {active.title}</span>
            </Link>
          </div>
        </div>

        {items.length > 1 && (
          <div
            role="tablist"
            aria-label="Escolher destaque"
            className="mt-8 flex items-center gap-1 lg:mt-0 lg:gap-3"
          >
            {items.map((item, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={item.id}
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={panelId}
                  aria-label={`Destaque ${index + 1} de ${items.length}: ${item.title}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => goTo(index)}
                  onKeyDown={handleTabKeyDown}
                  className="group/thumb relative flex min-h-11 min-w-11 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 lg:block lg:min-h-0 lg:min-w-0"
                >
                  {/* Mobile: indicador em ponto/barra */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "relative block h-1.5 overflow-hidden rounded-full bg-white/25 transition-all duration-300 lg:hidden",
                      isActive ? "w-8" : "w-1.5",
                    )}
                  >
                    {isActive && (
                      <span
                        className={cn(
                          "absolute inset-0 origin-left rounded-full bg-marquee",
                          autoplay && "animate-hero-progress",
                        )}
                        style={{ animationPlayState: isPaused ? "paused" : "running" }}
                        onAnimationEnd={autoplay ? () => goTo(activeIndex + 1) : undefined}
                      />
                    )}
                  </span>

                  {/* Desktop: miniatura 16:9 */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "hidden w-28 lg:block xl:w-36",
                      isActive ? "opacity-100" : "opacity-55 group-hover/thumb:opacity-90",
                    )}
                  >
                    <span
                      className={cn(
                        "relative block aspect-video overflow-hidden rounded-lg bg-ink-800 ring-1 transition",
                        isActive ? "ring-white/60" : "ring-line",
                      )}
                    >
                      {item.backdropPath && (
                        <Image
                          src={tmdbImage(item.backdropPath, "w300")}
                          alt=""
                          fill
                          sizes="144px"
                          className="object-cover"
                        />
                      )}
                    </span>
                    <span className="mt-2 block h-0.5 overflow-hidden rounded-full bg-white/15">
                      {isActive && (
                        <span
                          className={cn(
                            "block h-full origin-left bg-marquee",
                            autoplay && "animate-hero-progress",
                          )}
                          style={{ animationPlayState: isPaused ? "paused" : "running" }}
                          onAnimationEnd={autoplay ? () => goTo(activeIndex + 1) : undefined}
                        />
                      )}
                    </span>
                    <span className="mt-1.5 block truncate text-left text-xs font-medium text-fg-muted">
                      {item.title}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
