"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { DetailSection, SectionNotice } from "@/app/_components/details/detail-section";
import { plural } from "@/app/_components/details/details-format";
import type { PersonCredit } from "@/app/_components/details/use-details";
import { formatRating } from "@/app/_components/home/media-adapter";
import { cn } from "@/app/_lib/utils";

type MediaFilter = "all" | "movie" | "tv";
type CreditSource = "cast" | "crew";

const PAGE_SIZE = 40;

interface FilmographyProps {
  cast: PersonCredit[];
  crew: PersonCredit[];
  defaultSource: CreditSource;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

const pillClass = (active: boolean) =>
  cn(
    "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950",
    active
      ? "bg-fg text-ink-950"
      : "border border-line bg-ink-800 text-fg-muted hover:bg-ink-700 hover:text-fg",
  );

/** Filmografia completa agrupada por ano (mais recente primeiro) com filtro Todos / Filmes / Séries. */
export function Filmography({
  cast,
  crew,
  defaultSource,
  isLoading,
  isError,
  onRetry,
}: FilmographyProps) {
  const [filter, setFilter] = useState<MediaFilter>("all");
  // `null` até a pessoa escolher: segue o departamento principal (os créditos chegam depois da montagem).
  const [chosenSource, setSource] = useState<CreditSource | null>(null);
  const source: CreditSource =
    chosenSource ??
    (defaultSource === "crew" && crew.length === 0
      ? "cast"
      : defaultSource === "cast" && cast.length === 0 && crew.length > 0
        ? "crew"
        : defaultSource);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const credits = source === "cast" ? cast : crew;
  const counts = useMemo(
    () => ({
      all: credits.length,
      movie: credits.filter((credit) => credit.mediaType === "movie").length,
      tv: credits.filter((credit) => credit.mediaType === "tv").length,
    }),
    [credits],
  );

  const sorted = useMemo(() => {
    const filtered =
      filter === "all" ? credits : credits.filter((credit) => credit.mediaType === filter);
    // Sem data (anunciados) primeiro; depois do mais recente ao mais antigo.
    return [...filtered].sort((a, b) => {
      if (!a.date && !b.date) return b.popularity - a.popularity;
      if (!a.date) return -1;
      if (!b.date) return 1;
      return b.date.localeCompare(a.date);
    });
  }, [credits, filter]);

  const groups = useMemo(() => {
    const map = new Map<string, PersonCredit[]>();
    for (const credit of sorted.slice(0, limit)) {
      const key = credit.year ?? "Em breve";
      map.set(key, [...(map.get(key) ?? []), credit]);
    }
    return Array.from(map.entries());
  }, [sorted, limit]);

  const filters: { id: MediaFilter; label: string }[] = [
    { id: "all", label: "Todos" },
    { id: "movie", label: "Filmes" },
    { id: "tv", label: "Séries" },
  ];

  return (
    <DetailSection
      id="filmografia"
      title="Filmografia completa"
      description={
        !isLoading && !isError
          ? `${plural(counts.all, "título", "títulos")} ${source === "cast" ? "como intérprete" : "na equipe técnica"}.`
          : undefined
      }
    >
      <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div role="group" aria-label="Filtrar por tipo" className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => {
                setFilter(item.id);
                setLimit(PAGE_SIZE);
              }}
              className={pillClass(filter === item.id)}
            >
              {item.label}
              {!isLoading && (
                <span className={filter === item.id ? "text-ink-950/60" : "text-fg-subtle"}>
                  {counts[item.id]}
                </span>
              )}
            </button>
          ))}
        </div>
        {cast.length > 0 && crew.length > 0 && (
          <div role="group" aria-label="Tipo de crédito" className="flex gap-2">
            {(["cast", "crew"] as const).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={source === item}
                onClick={() => {
                  setSource(item);
                  setLimit(PAGE_SIZE);
                }}
                className={pillClass(source === item)}
              >
                {item === "cast" ? "Atuação" : "Equipe técnica"}
              </button>
            ))}
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3" aria-busy="true">
          <span className="sr-only">Carregando filmografia</span>
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="skeleton-ink h-14 rounded-xl" aria-hidden="true" />
          ))}
        </div>
      ) : isError ? (
        <SectionNotice onRetry={onRetry}>Não foi possível carregar a filmografia.</SectionNotice>
      ) : sorted.length === 0 ? (
        <SectionNotice>
          {filter === "all"
            ? "Nenhum trabalho catalogado ainda."
            : `Nenhum${filter === "movie" ? " filme" : "a série"} nesta filmografia.`}
        </SectionNotice>
      ) : (
        <>
          <ol className="overflow-hidden rounded-2xl border border-line bg-ink-900/60" aria-live="polite">
            {groups.map(([year, items]) => (
              <li key={year} className="grid border-b border-line last:border-b-0 sm:grid-cols-[88px_minmax(0,1fr)]">
                <h3 className="px-4 pb-1 pt-4 font-display text-[1.125rem] font-semibold tabular-nums text-fg-subtle sm:py-4 sm:text-right">
                  {year}
                </h3>
                <ul className="divide-y divide-white/[0.05] sm:border-l sm:border-line">
                  {items.map((credit) => (
                    <FilmographyRow key={credit.key} credit={credit} source={source} />
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          {sorted.length > limit && (
            <button
              type="button"
              onClick={() => setLimit((value) => value + PAGE_SIZE)}
              className="mt-4 inline-flex min-h-11 items-center rounded-full border border-line bg-ink-800 px-5 text-sm font-semibold text-fg transition hover:bg-ink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Mostrar mais ({sorted.length - limit} restantes)
            </button>
          )}
        </>
      )}
    </DetailSection>
  );
}

function FilmographyRow({ credit, source }: { credit: PersonCredit; source: CreditSource }) {
  const { card } = credit;
  const role = credit.role
    ? source === "cast"
      ? `como ${credit.role}`
      : credit.role
    : source === "cast"
      ? "Papel não informado"
      : "Função não informada";
  const episodes =
    credit.mediaType === "tv" && credit.episodeCount
      ? plural(credit.episodeCount, "episódio", "episódios")
      : null;

  return (
    <li className="flex items-center gap-4 px-4 py-3 transition hover:bg-white/[0.03]">
      <div className="min-w-0 flex-1">
        <Link
          href={card.href}
          className="rounded text-[0.9375rem] font-semibold leading-snug text-fg underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          {card.title}
        </Link>
        <p className="mt-0.5 text-[0.8125rem] leading-snug text-fg-muted">
          <span className="text-fg-subtle">{card.mediaLabel}</span>
          <span aria-hidden="true"> · </span>
          {role}
          {episodes && <span className="text-fg-subtle"> · {episodes}</span>}
        </p>
      </div>
      {card.rating !== null && credit.voteCount > 0 ? (
        <span className="inline-flex shrink-0 items-center gap-1 text-[0.8125rem] font-semibold tabular-nums text-marquee">
          <Star className="size-3.5 fill-current" aria-hidden="true" />
          <span className="sr-only">Nota </span>
          {formatRating(card.rating)}
        </span>
      ) : (
        <span className="shrink-0 text-[0.8125rem] text-fg-subtle">Sem nota</span>
      )}
    </li>
  );
}
