"use client";

import { useMemo } from "react";
import { useDocumentTitleFallback } from "@/app/_components/details/use-document-title";
import { DetailError } from "@/app/_components/details/detail-error";
import { plural } from "@/app/_components/details/details-format";
import { PersonDetailsSkeleton } from "@/app/_components/details/details-skeleton";
import type { TmdbPersonDetails } from "@/app/_components/details/details-types";
import {
  type PersonCredit,
  usePersonCredits,
  usePersonDetails,
} from "@/app/_components/details/use-details";
import { MovieRail } from "@/app/_components/home/movie-row";
import { Filmography } from "./filmography";
import { PersonHeader } from "./person-header";
import { PersonPhotos } from "./person-photos";

interface PersonDetailsViewProps {
  id: number;
  initialData: TmdbPersonDetails | null;
}

const KNOWN_FOR_LIMIT = 16;

/**
 * "Conhecido(a) por": os trabalhos com mais votos (relevância real, não só popularidade do dia).
 * Talk shows e aparições como "Self" ficam de fora quando há trabalhos de ficção suficientes.
 */
function pickKnownFor(credits: PersonCredit[]) {
  const withPoster = credits.filter((credit) => credit.card.posterPath);
  const fiction = withPoster.filter(
    (credit) => !/^(self|himself|herself|themselves|ele mesmo|ela mesma)\b/i.test(credit.role ?? ""),
  );
  const pool = fiction.length >= 6 ? fiction : withPoster;
  return [...pool]
    .sort((a, b) => b.voteCount * 0.7 + b.popularity * 30 - (a.voteCount * 0.7 + a.popularity * 30))
    .slice(0, KNOWN_FOR_LIMIT);
}

function knownForTitle(gender?: number) {
  if (gender === 1) return "Conhecida por";
  if (gender === 2) return "Conhecido por";
  return "Conhecido(a) por";
}

export function PersonDetailsView({ id, initialData }: PersonDetailsViewProps) {
  const personQuery = usePersonDetails(id, initialData);
  const creditsQuery = usePersonCredits(id);
  const person = personQuery.data;

  useDocumentTitleFallback(person?.name, !!initialData);

  const isActing = (person?.known_for_department ?? "Acting") === "Acting";
  const cast = useMemo(() => creditsQuery.data?.cast ?? [], [creditsQuery.data]);
  const crew = useMemo(() => creditsQuery.data?.crew ?? [], [creditsQuery.data]);
  const primary = isActing || crew.length === 0 ? cast : crew;

  const knownFor = useMemo(() => pickKnownFor(primary), [primary]);
  const ambientBackdrop = useMemo(
    () => knownFor.find((credit) => credit.card.backdropPath)?.card.backdropPath ?? null,
    [knownFor],
  );

  if (personQuery.isError && !person) {
    return (
      <DetailError
        title="Esta história saiu de cena"
        description="Não foi possível carregar os dados desta pessoa. Verifique sua conexão e tente de novo."
        onRetry={() => void personQuery.refetch()}
      />
    );
  }

  if (!person) return <PersonDetailsSkeleton />;

  const movies = primary.filter((credit) => credit.mediaType === "movie").length;
  const series = primary.length - movies;
  const creditsSummary = creditsQuery.data
    ? [movies ? plural(movies, "filme", "filmes") : null, series ? plural(series, "série", "séries") : null]
        .filter(Boolean)
        .join(" · ") || null
    : null;

  return (
    <>
      <PersonHeader person={person} ambientBackdrop={ambientBackdrop} creditsSummary={creditsSummary} />

      {(creditsQuery.isPending || knownFor.length > 0 || creditsQuery.isError) && (
        <MovieRail
          sectionId="conhecido-por"
          title={knownForTitle(person.gender)}
          description="Os trabalhos de maior destaque na carreira."
          items={creditsQuery.isPending ? undefined : knownFor.map((credit) => credit.card)}
          isLoading={creditsQuery.isPending}
          isError={creditsQuery.isError}
          onRetry={() => void creditsQuery.refetch()}
          showMediaType
        />
      )}

      <div className="page-container space-y-12 pb-16 pt-12 sm:space-y-14 lg:pb-24 lg:pt-16">
        <div className="max-w-4xl">
          <Filmography
            key={person.id}
            cast={cast}
            crew={crew}
            defaultSource={isActing ? "cast" : "crew"}
            isLoading={creditsQuery.isPending}
            isError={creditsQuery.isError}
            onRetry={() => void creditsQuery.refetch()}
          />
        </div>
        <PersonPhotos id={id} name={person.name} />
      </div>
    </>
  );
}
