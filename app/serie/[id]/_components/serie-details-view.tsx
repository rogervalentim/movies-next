"use client";

import { useMemo } from "react";
import { useDocumentTitleFallback } from "@/app/_components/details/use-document-title";
import Link from "next/link";
import { CastCarousel } from "@/app/_components/details/cast-carousel";
import { DetailError } from "@/app/_components/details/detail-error";
import {
  formatLongDate,
  formatRuntime,
  joinNames,
  languageName,
  plural,
  statusLabel,
  yearOf,
} from "@/app/_components/details/details-format";
import { MediaDetailsSkeleton } from "@/app/_components/details/details-skeleton";
import type { TmdbSerieDetails } from "@/app/_components/details/details-types";
import { MediaHero, type MediaHeroData } from "@/app/_components/details/media-hero";
import { MediaSidebarSpecs, type SpecItem } from "@/app/_components/details/media-sidebar-specs";
import { SimilarMediaRow } from "@/app/_components/details/similar-media-row";
import { useMediaDetails, useMediaVideos } from "@/app/_components/details/use-details";
import { VideosRail } from "@/app/_components/details/videos-rail";
import { SeasonList } from "./season-list";

interface SerieDetailsViewProps {
  id: number;
  initialData: TmdbSerieDetails | null;
}

function seriesYears(serie: TmdbSerieDetails) {
  const start = yearOf(serie.first_air_date);
  if (!start) return null;
  if (serie.in_production || serie.status === "Returning Series") return `${start}–`;
  const end = yearOf(serie.last_air_date);
  return end && end !== start ? `${start}–${end}` : start;
}

function toSerieHero(serie: TmdbSerieDetails): MediaHeroData {
  const rating =
    typeof serie.vote_average === "number" && serie.vote_average > 0 ? serie.vote_average : null;
  const facts: string[] = [];
  if (serie.number_of_seasons) {
    facts.push(plural(serie.number_of_seasons, "temporada", "temporadas"));
  }
  if (serie.number_of_episodes) {
    facts.push(plural(serie.number_of_episodes, "episódio", "episódios"));
  }

  return {
    mediaType: "tv",
    title: serie.name || serie.original_name || "Título não informado",
    tagline: serie.tagline?.trim() || null,
    overview: serie.overview?.trim() || "",
    posterPath: serie.poster_path || null,
    backdropPath: serie.backdrop_path || null,
    rating,
    voteCount: serie.vote_count ?? 0,
    year: seriesYears(serie),
    genres: serie.genres ?? [],
    facts,
    externalLink: null,
  };
}

function airingStatus(serie: TmdbSerieDetails) {
  const label = statusLabel(serie.status);
  if (serie.status === "Returning Series" && serie.in_production) return "Em exibição, com nova temporada em produção";
  return label;
}

function serieSpecs(serie: TmdbSerieDetails): SpecItem[] {
  const networks = serie.networks?.map((network) => network.name) ?? [];
  const companies = serie.production_companies?.map((company) => company.name) ?? [];
  const runtime = serie.episode_run_time?.find((minutes) => minutes > 0);
  const creators = serie.created_by ?? [];

  return [
    {
      label: "Título original",
      value: serie.original_name && serie.original_name !== serie.name ? serie.original_name : null,
    },
    { label: "Status de exibição", value: airingStatus(serie) },
    { label: "Estreia", value: formatLongDate(serie.first_air_date) },
    {
      label: serie.status === "Ended" || serie.status === "Canceled" ? "Último episódio" : "Episódio mais recente",
      value: formatLongDate(serie.last_air_date),
    },
    { label: networks.length > 1 ? "Emissoras" : "Emissora", value: joinNames(networks) },
    {
      label: creators.length > 1 ? "Criadores" : "Criação",
      value: creators.length ? (
        <span className="flex flex-wrap gap-x-1">
          {creators.map((creator, index) => (
            <span key={creator.id ?? creator.name}>
              {creator.id ? (
                <Link
                  href={`/person/${creator.id}`}
                  className="underline decoration-fg-subtle underline-offset-4 transition hover:decoration-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  {creator.name}
                </Link>
              ) : (
                creator.name
              )}
              {index < creators.length - 1 ? "," : ""}
            </span>
          ))}
        </span>
      ) : null,
    },
    { label: "Duração do episódio", value: runtime ? `~${formatRuntime(runtime)}` : null },
    { label: "Idioma original", value: languageName(serie.original_language) },
    { label: companies.length > 1 ? "Produtoras" : "Produtora", value: joinNames(companies) },
  ];
}

export function SerieDetailsView({ id, initialData }: SerieDetailsViewProps) {
  const query = useMediaDetails<TmdbSerieDetails>("tv", id, initialData);
  const videos = useMediaVideos("tv", id);
  const serie = query.data;

  const hero = useMemo(() => (serie ? toSerieHero(serie) : null), [serie]);

  useDocumentTitleFallback(hero?.title, !!initialData);

  if (query.isError && !serie) {
    return (
      <DetailError
        title="Esta série saiu do ar"
        description="Não foi possível carregar os detalhes desta série. Verifique sua conexão e tente de novo."
        onRetry={() => void query.refetch()}
      />
    );
  }

  if (!serie || !hero) return <MediaDetailsSkeleton />;

  const videoList = videos.data?.videos ?? [];
  const hasSeasons = (serie.seasons?.length ?? 0) > 0;

  return (
    <>
      <MediaHero
        data={hero}
        trailer={videos.data?.trailer ?? null}
        isTrailerLoading={videos.isPending}
        secondaryHref={hasSeasons ? "#temporadas" : "#elenco"}
        secondaryLabel={hasSeasons ? "Ver temporadas" : "Ver elenco"}
      />

      <div className="page-container grid gap-12 pb-4 pt-6 lg:grid-cols-12 lg:gap-10 lg:pt-10">
        <div className="min-w-0 space-y-12 lg:col-span-8 lg:space-y-14">
          <CastCarousel mediaType="tv" id={id} />
          <SeasonList serieId={id} serieTitle={hero.title} seasons={serie.seasons ?? []} />
          {videoList.length > 1 && <VideosRail title={hero.title} videos={videoList} />}
        </div>
        <div className="lg:col-span-4">
          <MediaSidebarSpecs items={serieSpecs(serie)} className="lg:sticky lg:top-24" />
        </div>
      </div>

      <div className="pb-16 pt-12 lg:pb-24 lg:pt-16">
        <SimilarMediaRow mediaType="tv" id={id} />
      </div>
    </>
  );
}
