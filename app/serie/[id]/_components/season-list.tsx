"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronRight, Star } from "lucide-react";
import { DetailSection, SectionNotice } from "@/app/_components/details/detail-section";
import { plural, yearOf } from "@/app/_components/details/details-format";
import type { TmdbSeason } from "@/app/_components/details/details-types";
import { formatRating, tmdbImage } from "@/app/_components/home/media-adapter";
import { SeasonEpisodesDialog } from "./season-episodes-dialog";

const INITIAL_VISIBLE = 6;

interface SeasonListProps {
  serieId: number;
  serieTitle: string;
  seasons: TmdbSeason[];
}

/** Temporadas em cards horizontais (pôster, nome, ano, episódios e sinopse curta). Especiais vão para o fim. */
export function SeasonList({ serieId, serieTitle, seasons }: SeasonListProps) {
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState<TmdbSeason | null>(null);

  const ordered = [...seasons].sort((a, b) => {
    if (a.season_number === 0) return 1;
    if (b.season_number === 0) return -1;
    return a.season_number - b.season_number;
  });
  const visible = expanded ? ordered : ordered.slice(0, INITIAL_VISIBLE);
  const regularCount = seasons.filter((season) => season.season_number > 0).length;

  return (
    <DetailSection
      id="temporadas"
      title="Temporadas"
      description={
        regularCount > 0
          ? `${plural(regularCount, "temporada", "temporadas")}. Escolha uma para ver os episódios.`
          : undefined
      }
    >
      {ordered.length === 0 ? (
        <SectionNotice>Nenhuma temporada cadastrada para esta série.</SectionNotice>
      ) : (
        <>
          <ul className="grid gap-3 xl:grid-cols-2" role="list">
            {visible.map((season) => (
              <li key={season.id}>
                <SeasonCard
                  season={season}
                  serieTitle={serieTitle}
                  onOpen={() => setSelected(season)}
                />
              </li>
            ))}
          </ul>
          {ordered.length > INITIAL_VISIBLE && (
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              aria-expanded={expanded}
              className="mt-4 inline-flex min-h-11 items-center rounded-full border border-line bg-ink-800 px-5 text-sm font-semibold text-fg transition hover:bg-ink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {expanded
                ? "Mostrar menos"
                : `Mostrar todas as ${ordered.length} temporadas`}
            </button>
          )}
        </>
      )}

      <SeasonEpisodesDialog serieId={serieId} season={selected} onClose={() => setSelected(null)} />
    </DetailSection>
  );
}

function SeasonCard({
  season,
  serieTitle,
  onOpen,
}: {
  season: TmdbSeason;
  serieTitle: string;
  onOpen: () => void;
}) {
  const year = yearOf(season.air_date);
  const episodes = season.episode_count ?? 0;
  const rating = season.vote_average && season.vote_average > 0 ? season.vote_average : null;

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group/season flex h-full w-full gap-4 rounded-2xl border border-line bg-ink-900 p-3 text-left shadow-e1 transition hover:border-white/20 hover:bg-ink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 sm:p-4"
      aria-label={`Ver episódios de ${season.name}${year ? ` (${year})` : ""}, ${plural(episodes, "episódio", "episódios")}`}
    >
      <div className="relative aspect-[2/3] w-[76px] shrink-0 overflow-hidden rounded-[10px] bg-ink-800 ring-1 ring-line sm:w-[92px]">
        {season.poster_path ? (
          <Image
            src={tmdbImage(season.poster_path, "w300")}
            alt={`Pôster de ${season.name} de ${serieTitle}`}
            fill
            sizes="92px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-b from-ink-700 to-ink-800 p-2 text-center">
            <span className="font-display text-sm font-semibold leading-tight text-fg-subtle">
              {season.season_number === 0 ? "Especiais" : `T${season.season_number}`}
            </span>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[1rem] font-semibold leading-snug text-fg">{season.name}</h3>
          <ChevronRight
            className="mt-0.5 size-4 shrink-0 text-fg-subtle transition group-hover/season:translate-x-0.5 group-hover/season:text-fg motion-reduce:transition-none"
            aria-hidden="true"
          />
        </div>
        <p className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.8125rem] font-medium tabular-nums text-fg-muted">
          {year && <span>{year}</span>}
          <span>{plural(episodes, "episódio", "episódios")}</span>
          {rating !== null && (
            <span className="inline-flex items-center gap-1 text-marquee">
              <Star className="size-3.5 fill-current" aria-hidden="true" />
              {formatRating(rating)}
            </span>
          )}
        </p>
        <p className="mt-2 line-clamp-3 text-[0.875rem] leading-relaxed text-fg-muted">
          {season.overview?.trim() || "Sinopse da temporada ainda não disponível."}
        </p>
      </div>
    </button>
  );
}
