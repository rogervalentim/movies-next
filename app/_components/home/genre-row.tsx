"use client";

import { useState } from "react";
import { GenrePills } from "./genre-pills";
import type { TmdbGenre } from "./media-adapter";
import { MovieRail } from "./movie-row";
import { useGenres, useMediaList } from "./use-tmdb";

const DEFAULT_GENRE_ID = 28; // Ação

export function GenreRow() {
  const genresQuery = useGenres("movie");
  const genres = genresQuery.data ?? [];
  const [selected, setSelected] = useState<TmdbGenre | null>(null);
  const active =
    selected ?? genres.find((genre) => genre.id === DEFAULT_GENRE_ID) ?? genres[0] ?? null;

  const listQuery = useMediaList("discover/movie", "movie", {
    params: active
      ? { with_genres: String(active.id), sort_by: "popularity.desc" }
      : undefined,
    enabled: !!active,
    keepPrevious: true,
  });

  return (
    <MovieRail
      title="Navegar por gênero"
      description="Escolha um gênero e veja o que está mais popular nele agora."
      items={listQuery.data}
      isLoading={genresQuery.isPending || listQuery.isPending}
      isError={genresQuery.isError || listQuery.isError}
      isRefreshing={listQuery.isPlaceholderData && listQuery.isFetching}
      onRetry={() => {
        if (genresQuery.isError) void genresQuery.refetch();
        void listQuery.refetch();
      }}
      emptyMessage={
        active
          ? `Nenhum filme de ${active.name.toLowerCase()} encontrado. Experimente outro gênero.`
          : undefined
      }
      toolbar={
        <GenrePills
          genres={genres}
          activeGenreId={active?.id ?? null}
          onSelect={setSelected}
          isLoading={genresQuery.isPending}
        />
      }
    />
  );
}
