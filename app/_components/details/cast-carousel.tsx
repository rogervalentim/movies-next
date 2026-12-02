"use client";

import Image from "next/image";
import Link from "next/link";
import type { MediaType } from "../home/media-adapter";
import { tmdbImage } from "../home/media-adapter";
import { ColumnRail, DetailSection, SectionNotice } from "./detail-section";
import { useMediaCast } from "./use-details";

const PERSON_CARD_WIDTH = "w-[34vw] min-[430px]:w-[30vw] sm:w-[148px] lg:w-[152px]";
const MAX_CAST = 24;

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase("pt-BR"))
    .join("");
}

/** Retrato 2:3 da pessoa com fallback em iniciais. Compartilhado com o elenco das temporadas. */
export function PersonPortrait({
  name,
  profilePath,
  sizes,
}: {
  name: string;
  profilePath?: string | null;
  sizes: string;
}) {
  return (
    <div className="relative aspect-[2/3] overflow-hidden rounded-[10px] bg-ink-800 shadow-e1 ring-1 ring-line transition-[box-shadow] duration-200 group-hover/person:shadow-e2 group-hover/person:ring-white/20 group-focus-visible/person:ring-2 group-focus-visible/person:ring-brand group-focus-visible/person:ring-offset-[3px] group-focus-visible/person:ring-offset-ink-950">
      {profilePath ? (
        <Image
          src={tmdbImage(profilePath, "w300")}
          alt={`Foto de ${name}`}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover/person:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover/person:scale-100"
        />
      ) : (
        <div
          className="flex h-full items-center justify-center bg-gradient-to-b from-ink-700 to-ink-800"
          role="img"
          aria-label={`${name} (sem foto)`}
        >
          <span className="font-display text-3xl font-semibold text-fg-subtle">
            {initials(name)}
          </span>
        </div>
      )}
    </div>
  );
}

export function CastCard({
  id,
  name,
  character,
  profilePath,
}: {
  id: number;
  name: string;
  character?: string | null;
  profilePath?: string | null;
}) {
  return (
    <li className={`shrink-0 snap-start ${PERSON_CARD_WIDTH}`}>
      <Link
        href={`/person/${id}`}
        className="group/person block rounded-[10px] outline-none"
        aria-label={character ? `${name} como ${character}` : name}
      >
        <PersonPortrait
          name={name}
          profilePath={profilePath}
          sizes="(max-width: 639px) 34vw, 152px"
        />
        <p className="mt-2.5 truncate text-[0.9375rem] font-semibold leading-tight text-fg" title={name}>
          {name}
        </p>
        <p
          className="mt-0.5 line-clamp-2 text-[0.8125rem] leading-snug text-fg-muted"
          title={character ?? undefined}
        >
          {character || "Personagem não informado"}
        </p>
      </Link>
    </li>
  );
}

function CastSkeleton() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, index) => (
        <li key={index} className={`shrink-0 ${PERSON_CARD_WIDTH}`} aria-hidden="true">
          <div className="skeleton-ink aspect-[2/3] rounded-[10px]" />
          <div className="skeleton-ink mt-3 h-4 w-4/5 rounded" />
          <div className="skeleton-ink mt-2 h-3 w-3/5 rounded" />
        </li>
      ))}
    </>
  );
}

interface CastCarouselProps {
  mediaType: MediaType;
  id: number;
  sectionId?: string;
}

export function CastCarousel({ mediaType, id, sectionId = "elenco" }: CastCarouselProps) {
  const query = useMediaCast(mediaType, id);
  const cast = query.data?.slice(0, MAX_CAST);

  if (query.isError && !cast) {
    return (
      <DetailSection id={sectionId} title="Elenco principal">
        <SectionNotice onRetry={() => void query.refetch()}>
          Não foi possível carregar o elenco.
        </SectionNotice>
      </DetailSection>
    );
  }

  if (cast && cast.length === 0) {
    return (
      <DetailSection id={sectionId} title="Elenco principal">
        <SectionNotice>O elenco deste título ainda não foi catalogado.</SectionNotice>
      </DetailSection>
    );
  }

  return (
    <ColumnRail
      id={sectionId}
      title="Elenco principal"
      contentKey={cast}
      busy={query.isPending}
    >
      {cast
        ? cast.map((person, index) => (
            <CastCard
              key={`${person.id}-${index}`}
              id={person.id}
              name={person.name}
              character={person.character}
              profilePath={person.profile_path}
            />
          ))
        : <CastSkeleton />}
    </ColumnRail>
  );
}
