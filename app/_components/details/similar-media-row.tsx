"use client";

import type { MediaType } from "../home/media-adapter";
import { MovieRail } from "../home/movie-row";
import { useRelatedMedia } from "./use-details";

interface SimilarMediaRowProps {
  mediaType: MediaType;
  id: number;
}

/** Trilho "Recomendados" (cai para "Similares") com o MovieCard da Home. */
export function SimilarMediaRow({ mediaType, id }: SimilarMediaRowProps) {
  const query = useRelatedMedia(mediaType, id);
  const noun = mediaType === "tv" ? "séries" : "filmes";
  const title =
    query.data?.source === "similar"
      ? `${mediaType === "tv" ? "Séries" : "Filmes"} parecidos`
      : "Recomendados";

  return (
    <MovieRail
      title={title}
      description={`${mediaType === "tv" ? "Outras séries" : "Outros filmes"} que combinam com este título.`}
      items={query.data?.items}
      isLoading={query.isPending}
      isError={query.isError}
      onRetry={() => void query.refetch()}
      emptyMessage={`Ainda não há ${noun} relacionados a este título.`}
    />
  );
}
