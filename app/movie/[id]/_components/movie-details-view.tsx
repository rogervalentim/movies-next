"use client";

import { useMemo } from "react";
import { useDocumentTitleFallback } from "@/app/_components/details/use-document-title";
import { CastCarousel } from "@/app/_components/details/cast-carousel";
import { CollectionRow } from "@/app/_components/details/collection-row";
import { DetailError } from "@/app/_components/details/detail-error";
import {
  formatLongDate,
  formatRuntime,
  formatUsd,
  joinNames,
  languageName,
  statusLabel,
  yearOf,
} from "@/app/_components/details/details-format";
import { MediaDetailsSkeleton } from "@/app/_components/details/details-skeleton";
import type { TmdbMovieDetails } from "@/app/_components/details/details-types";
import { MediaHero, type MediaHeroData } from "@/app/_components/details/media-hero";
import { MediaSidebarSpecs, type SpecItem } from "@/app/_components/details/media-sidebar-specs";
import { SimilarMediaRow } from "@/app/_components/details/similar-media-row";
import { useMediaDetails, useMediaVideos } from "@/app/_components/details/use-details";
import { VideosRail } from "@/app/_components/details/videos-rail";

interface MovieDetailsViewProps {
  id: number;
  initialData: TmdbMovieDetails | null;
}

export function toMovieHero(movie: TmdbMovieDetails): MediaHeroData {
  const rating =
    typeof movie.vote_average === "number" && movie.vote_average > 0 ? movie.vote_average : null;
  const runtime = formatRuntime(movie.runtime);

  return {
    mediaType: "movie",
    title: movie.title || movie.original_title || "Título não informado",
    tagline: movie.tagline?.trim() || null,
    overview: movie.overview?.trim() || "",
    posterPath: movie.poster_path || null,
    backdropPath: movie.backdrop_path || null,
    rating,
    voteCount: movie.vote_count ?? 0,
    year: yearOf(movie.release_date),
    genres: movie.genres ?? [],
    facts: runtime ? [runtime] : [],
    externalLink: movie.imdb_id
      ? { href: `https://www.imdb.com/title/${movie.imdb_id}/`, label: "IMDb" }
      : null,
  };
}

function movieSpecs(movie: TmdbMovieDetails): SpecItem[] {
  const companies = movie.production_companies?.map((company) => company.name) ?? [];
  const countries = movie.production_countries?.map((country) => country.name) ?? [];
  const title = movie.title || "";

  return [
    {
      label: "Título original",
      value: movie.original_title && movie.original_title !== title ? movie.original_title : null,
    },
    { label: "Status", value: statusLabel(movie.status) },
    { label: "Lançamento", value: formatLongDate(movie.release_date) },
    { label: "Duração", value: formatRuntime(movie.runtime) },
    { label: "Idioma original", value: languageName(movie.original_language) },
    { label: "Orçamento", value: formatUsd(movie.budget) },
    { label: "Receita mundial", value: formatUsd(movie.revenue) },
    { label: companies.length > 1 ? "Produtoras" : "Produtora", value: joinNames(companies) },
    { label: "País de produção", value: joinNames(countries) },
  ];
}

export function MovieDetailsView({ id, initialData }: MovieDetailsViewProps) {
  const query = useMediaDetails<TmdbMovieDetails>("movie", id, initialData);
  const videos = useMediaVideos("movie", id);
  const movie = query.data;

  const hero = useMemo(() => (movie ? toMovieHero(movie) : null), [movie]);

  useDocumentTitleFallback(hero?.title, !!initialData);

  if (query.isError && !movie) {
    return (
      <DetailError
        title="Este filme saiu de cena"
        description="Não foi possível carregar os detalhes deste filme. Verifique sua conexão e tente de novo."
        onRetry={() => void query.refetch()}
      />
    );
  }

  if (!movie || !hero) return <MediaDetailsSkeleton />;

  const videoList = videos.data?.videos ?? [];

  return (
    <>
      <MediaHero
        data={hero}
        trailer={videos.data?.trailer ?? null}
        isTrailerLoading={videos.isPending}
        secondaryHref="#elenco"
        secondaryLabel="Ver elenco"
      />

      <div className="page-container grid gap-12 pb-4 pt-6 lg:grid-cols-12 lg:gap-10 lg:pt-10">
        <div className="min-w-0 space-y-12 lg:col-span-8 lg:space-y-14">
          <CastCarousel mediaType="movie" id={id} />
          {videoList.length > 1 && <VideosRail title={hero.title} videos={videoList} />}
        </div>
        <div className="lg:col-span-4">
          <MediaSidebarSpecs items={movieSpecs(movie)} className="lg:sticky lg:top-24" />
        </div>
      </div>

      <div className="space-y-12 pb-16 pt-12 sm:space-y-14 lg:space-y-[4.5rem] lg:pb-24 lg:pt-16">
        {movie.belongs_to_collection && (
          <CollectionRow
            collectionId={movie.belongs_to_collection.id}
            collectionName={movie.belongs_to_collection.name}
            currentId={movie.id}
          />
        )}
        <SimilarMediaRow mediaType="movie" id={id} />
      </div>
    </>
  );
}
