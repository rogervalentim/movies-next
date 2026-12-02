"use client";

import { useQuery } from "@tanstack/react-query";
import { type TmdbListItem, toMediaCardData } from "../home/media-adapter";
import { MovieRail } from "../home/movie-row";
import { fetchTmdb } from "../home/use-tmdb";

interface CollectionRowProps {
  collectionId: number;
  collectionName: string;
  currentId: number;
}

/** "Faz parte da coleção": os filmes da franquia em ordem de lançamento, com o MovieCard da Home. */
export function CollectionRow({ collectionId, collectionName, currentId }: CollectionRowProps) {
  const endpoint = `collection/${collectionId}`;
  const query = useQuery({
    queryKey: ["tmdb", endpoint],
    queryFn: async ({ signal }) => {
      const data = await fetchTmdb<{ parts?: TmdbListItem[] }>(endpoint, undefined, signal);
      return [...(data.parts ?? [])]
        .sort((a, b) => (a.release_date || "9999").localeCompare(b.release_date || "9999"))
        .map((part) => toMediaCardData(part, "movie"));
    },
    staleTime: 5 * 60 * 1000,
  });

  const items = query.data?.filter((item) => item.id !== currentId);
  if (query.isSuccess && (!items || items.length === 0)) return null;

  return (
    <MovieRail
      title={collectionName}
      description="Outros filmes desta coleção, em ordem de lançamento."
      items={items}
      isLoading={query.isPending}
      isError={query.isError}
      onRetry={() => void query.refetch()}
    />
  );
}
