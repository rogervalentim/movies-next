"use client";

import Image from "next/image";
import { ArrowDown, ArrowUpRight, Play, Star } from "lucide-react";
import { cn } from "../../_lib/utils";
import { type MediaType, type TmdbVideo, formatRating, tmdbImage } from "../home/media-adapter";
import type { TmdbNamed } from "./details-types";
import { primaryCta, secondaryCta } from "./detail-styles";
import { TrailerModal } from "./trailer-modal";

export interface MediaHeroData {
  mediaType: MediaType;
  title: string;
  tagline: string | null;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  rating: number | null;
  voteCount: number;
  year: string | null;
  genres: TmdbNamed[];
  /** Fatos curtos depois do ano: duração (filme) ou temporadas/episódios (série). */
  facts: string[];
  externalLink?: { href: string; label: string } | null;
}

interface MediaHeroProps {
  data: MediaHeroData;
  trailer: TmdbVideo | null;
  isTrailerLoading: boolean;
  /** Âncora da primeira seção do corpo, usada pelo CTA secundário. */
  secondaryHref: string;
  secondaryLabel: string;
}

/** Hero de detalhe: backdrop full-bleed, pôster sobreposto (≥ md) e hierarquia do Design Paper. */
export function MediaHero({
  data,
  trailer,
  isTrailerLoading,
  secondaryHref,
  secondaryLabel,
}: MediaHeroProps) {
  const typeLabel = data.mediaType === "tv" ? "Série" : "Filme";
  const votes =
    data.voteCount > 0
      ? `${data.voteCount.toLocaleString("pt-BR", { notation: "compact" })} ${data.voteCount === 1 ? "voto" : "votos"}`
      : null;

  return (
    <section
      aria-labelledby="media-title"
      className="relative isolate overflow-hidden bg-ink-950"
    >
      {/* Backdrop: a imagem é a única fonte de luz forte da página. */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        {data.backdropPath ? (
          <Image
            src={tmdbImage(data.backdropPath, "w1280")}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[50%_20%]"
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(ellipse_at_70%_20%,rgb(242_184_75/0.10),transparent_55%),linear-gradient(160deg,#161A22,#090B10_70%)]" />
        )}
        {/* (1) Fade inferior: funde com o canvas. (2) Lateral no desktop: contraste AA para o texto. */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/80 to-ink-950/20 lg:via-ink-950/40 lg:to-transparent" />
        <div
          className="absolute inset-0 hidden lg:block"
          style={{
            backgroundImage:
              "linear-gradient(90deg, #090B10 0%, rgb(9 11 16 / 0.92) 36%, rgb(9 11 16 / 0.4) 66%, transparent 100%)",
          }}
        />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink-950/70 to-transparent" />
      </div>

      <div className="page-container grid min-h-[620px] items-end gap-8 pb-10 pt-[46vw] min-[430px]:pt-[38vw] sm:pt-56 md:grid-cols-[200px_minmax(0,1fr)] md:pb-14 lg:min-h-[min(86svh,780px)] lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12 lg:pb-16 lg:pt-36">
        {/* Pôster: oculto no mobile para priorizar a leitura. */}
        <div className="relative hidden aspect-[2/3] overflow-hidden rounded-[14px] bg-ink-800 shadow-e2 ring-1 ring-white/10 md:block">
          {data.posterPath ? (
            <Image
              src={tmdbImage(data.posterPath, "w500")}
              alt={`Pôster de ${data.title}`}
              fill
              priority
              sizes="(max-width: 1023px) 200px, 260px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-b from-ink-700 to-ink-800 p-5 text-center">
              <span className="font-display text-xl font-semibold leading-tight text-fg-muted">
                {data.title}
              </span>
            </div>
          )}
        </div>

        <div className="min-w-0 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5 text-[0.8125rem] font-medium tabular-nums">
            <span className="inline-flex min-h-7 items-center rounded-full border border-white/15 bg-white/10 px-3 font-semibold text-fg backdrop-blur-md">
              {typeLabel}
            </span>
            {data.rating !== null && (
              <span className="inline-flex items-center gap-1.5 text-marquee">
                <Star className="size-4 fill-current" aria-hidden="true" />
                <span className="text-[0.9375rem] font-semibold">
                  <span className="sr-only">Nota média </span>
                  {formatRating(data.rating)}
                </span>
                {votes && <span className="text-fg-subtle">({votes})</span>}
              </span>
            )}
          </div>

          <h1
            id="media-title"
            className="mt-4 max-w-[18ch] text-balance font-display text-[clamp(2.25rem,5.2vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.03em] text-fg"
          >
            {data.title}
          </h1>

          {data.tagline && (
            <p className="mt-3 max-w-[48ch] text-[1.0625rem] font-medium italic text-fg/80">
              {data.tagline}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.875rem] font-medium tabular-nums text-fg-muted">
            {[data.year, ...data.facts].filter(Boolean).map((fact, index) => (
              <span key={`${fact}-${index}`} className="inline-flex items-center gap-3">
                {index > 0 && <span aria-hidden="true" className="size-1 rounded-full bg-fg-subtle" />}
                {fact}
              </span>
            ))}
          </div>

          {data.genres.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Gêneros">
              {data.genres.map((genre) => (
                <li
                  key={genre.id ?? genre.name}
                  className="rounded-full border border-line bg-ink-800/70 px-3 py-1 text-[0.8125rem] font-medium text-fg/90 backdrop-blur-md"
                >
                  {genre.name}
                </li>
              ))}
            </ul>
          )}

          <p className="mt-5 max-w-[62ch] text-[1rem] leading-relaxed text-fg/90 line-clamp-5 sm:text-[1.0625rem] lg:line-clamp-none">
            {data.overview || "A sinopse deste título ainda não está disponível em português."}
          </p>

          <div className="mt-7 flex flex-col gap-3 min-[460px]:flex-row min-[460px]:flex-wrap min-[460px]:items-center">
            {trailer ? (
              <TrailerModal
                title={data.title}
                video={trailer}
                trigger={
                  <button type="button" className={primaryCta}>
                    <Play className="size-4 fill-current" aria-hidden="true" />
                    Assistir trailer
                  </button>
                }
              />
            ) : (
              isTrailerLoading && (
                <span
                  className="skeleton-ink inline-block h-12 w-48 rounded-full"
                  aria-hidden="true"
                />
              )
            )}
            <a href={secondaryHref} className={trailer || isTrailerLoading ? secondaryCta : primaryCta}>
              <ArrowDown className="size-4" aria-hidden="true" />
              {secondaryLabel}
            </a>
            {data.externalLink && (
              <a
                href={data.externalLink.href}
                target="_blank"
                rel="noreferrer"
                className={cn(
                  "inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-fg-muted transition hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                )}
              >
                {data.externalLink.label}
                <ArrowUpRight className="size-4" aria-hidden="true" />
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
            )}
          </div>
          {!trailer && !isTrailerLoading && (
            <p className="mt-3 text-sm text-fg-subtle">Trailer indisponível para este título.</p>
          )}
        </div>
      </div>
    </section>
  );
}
