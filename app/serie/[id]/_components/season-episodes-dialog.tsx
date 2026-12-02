"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchTmdb } from "@/app/_components/home/use-tmdb";
import { SectionNotice } from "@/app/_components/details/detail-section";
import type { TmdbSeason } from "@/app/_components/details/details-types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/app/_components/ui/dialog";
import { cn } from "@/app/_lib/utils";
import { CrewItem } from "./crew-item";
import { EpisodeItem } from "./episode-item";

interface PersonRef {
  id: number;
  name: string;
  profile_path: string | null;
}

interface EpisodeData {
  id: number;
  name: string;
  overview: string;
  air_date: string;
  episode_number: number;
  runtime: number | null;
  still_path: string | null;
  vote_average: number;
  crew?: (PersonRef & { job: string })[];
  guest_stars?: (PersonRef & { character: string })[];
}

type Tab = "episodes" | "crew" | "guests";

interface SeasonEpisodesDialogProps {
  serieId: number;
  season: TmdbSeason | null;
  onClose: () => void;
}

/** Guia da temporada (episódios, equipe e participações), no mesmo endpoint `tv/{id}/season/{n}` de antes. */
export function SeasonEpisodesDialog({ serieId, season, onClose }: SeasonEpisodesDialogProps) {
  const [tab, setTab] = useState<Tab>("episodes");
  const endpoint = season ? `tv/${serieId}/season/${season.season_number}` : "";
  const query = useQuery({
    queryKey: ["tmdb", endpoint],
    queryFn: async ({ signal }) =>
      (await fetchTmdb<{ episodes?: EpisodeData[] }>(endpoint, undefined, signal)).episodes ?? [],
    enabled: season !== null,
    staleTime: 5 * 60 * 1000,
  });

  const episodes = useMemo(() => query.data ?? [], [query.data]);
  const crew = useMemo(() => uniqueById(episodes.flatMap((episode) => episode.crew ?? [])), [episodes]);
  const guests = useMemo(
    () => uniqueById(episodes.flatMap((episode) => episode.guest_stars ?? [])),
    [episodes],
  );

  const tabs: { id: Tab; label: string }[] = [
    { id: "episodes", label: `Episódios (${episodes.length})` },
    { id: "crew", label: `Equipe (${crew.length})` },
    { id: "guests", label: `Participações (${guests.length})` },
  ];

  return (
    <Dialog
      open={season !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
          setTab("episodes");
        }
      }}
    >
      <DialogContent className="flex max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-5xl flex-col gap-0 overflow-hidden rounded-2xl border-line bg-ink-950 p-0 text-fg sm:rounded-2xl [&>button]:right-4 [&>button]:top-4 [&>button]:grid [&>button]:size-9 [&>button]:place-items-center [&>button]:rounded-full [&>button]:bg-ink-800 [&>button]:opacity-100">
        <DialogHeader className="border-b border-line p-5 pr-16 text-left sm:p-7 sm:pr-16">
          <DialogTitle className="font-display text-[1.5rem] font-semibold leading-tight tracking-[-0.015em] sm:text-[1.75rem]">
            {season?.name}
          </DialogTitle>
          <DialogDescription className="line-clamp-3 max-w-3xl pt-1 leading-relaxed text-fg-muted">
            {season?.overview?.trim() ||
              "Explore os episódios e quem deu vida a esta temporada."}
          </DialogDescription>
          <div className="scrollbar-none -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pt-1" role="tablist" aria-label="Conteúdo da temporada">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm font-semibold tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                  tab === item.id
                    ? "bg-fg text-ink-950"
                    : "border border-line bg-ink-800 text-fg-muted hover:bg-ink-700 hover:text-fg",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7" role="tabpanel" aria-busy={query.isPending}>
          {query.isPending ? (
            <div className="grid gap-4 lg:grid-cols-2" aria-label="Carregando episódios">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="overflow-hidden rounded-2xl border border-line bg-ink-900">
                  <div className="skeleton-ink aspect-video" />
                  <div className="space-y-3 p-5">
                    <div className="skeleton-ink h-5 w-3/5 rounded" />
                    <div className="skeleton-ink h-4 w-full rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : query.isError ? (
            <SectionNotice onRetry={() => void query.refetch()}>
              Não foi possível carregar esta temporada.
            </SectionNotice>
          ) : tab === "episodes" ? (
            episodes.length ? (
              <div className="grid gap-4 lg:grid-cols-2">
                {episodes.map((episode) => (
                  <EpisodeItem key={episode.id} {...episode} />
                ))}
              </div>
            ) : (
              <SectionNotice>Nenhum episódio disponível para esta temporada.</SectionNotice>
            )
          ) : (
            <PeopleGrid
              people={tab === "crew" ? crew : guests}
              empty={
                tab === "crew"
                  ? "A equipe desta temporada ainda não foi informada."
                  : "Não há participações especiais cadastradas."
              }
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function PeopleGrid({
  people,
  empty,
}: {
  people: (PersonRef & { job?: string; character?: string })[];
  empty: string;
}) {
  if (people.length === 0) return <SectionNotice>{empty}</SectionNotice>;
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {people.map((person) => (
        <CrewItem
          key={person.id}
          id={person.id}
          name={person.name}
          profile_path={person.profile_path}
          job={person.job}
          character={person.character}
        />
      ))}
    </div>
  );
}

function uniqueById<T extends { id: number }>(items: T[]) {
  return Array.from(new Map(items.map((item) => [item.id, item])).values());
}
