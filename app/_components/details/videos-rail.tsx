"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import type { TmdbVideo } from "../home/media-adapter";
import { ColumnRail } from "./detail-section";
import { TrailerModal } from "./trailer-modal";

const VIDEO_TYPE_LABELS: Record<string, string> = {
  Trailer: "Trailer",
  Teaser: "Teaser",
  Clip: "Cena",
  Featurette: "Bastidores",
  "Behind the Scenes": "Bastidores",
  Bloopers: "Erros de gravação",
  "Opening Credits": "Abertura",
  Recap: "Resumo",
};

interface VideosRailProps {
  title: string;
  videos: TmdbVideo[];
}

/** Trilho de vídeos (trailers, teasers, bastidores) que abre o mesmo TrailerModal do Hero. */
export function VideosRail({ title, videos }: VideosRailProps) {
  const [selected, setSelected] = useState<TmdbVideo | null>(null);
  const list = videos.slice(0, 12);

  return (
    <>
      <ColumnRail id="videos" title="Vídeos" contentKey={list}>
        {list.map((video) => (
          <li key={video.key} className="w-[68vw] shrink-0 snap-start sm:w-[280px]">
            <button
              type="button"
              onClick={() => setSelected(video)}
              className="group/video block w-full rounded-[10px] text-left outline-none"
              aria-label={`Assistir ${video.name}`}
            >
              <div className="relative aspect-video overflow-hidden rounded-[10px] bg-ink-800 shadow-e1 ring-1 ring-line transition-[box-shadow] duration-200 group-hover/video:shadow-e2 group-hover/video:ring-white/20 group-focus-visible/video:ring-2 group-focus-visible/video:ring-brand group-focus-visible/video:ring-offset-[3px] group-focus-visible/video:ring-offset-ink-950">
                <Image
                  src={`https://img.youtube.com/vi/${video.key}/mqdefault.jpg`}
                  alt=""
                  fill
                  sizes="(max-width: 639px) 68vw, 280px"
                  className="object-cover transition-transform duration-500 group-hover/video:scale-[1.04] motion-reduce:transition-none"
                />
                <span className="absolute inset-0 grid place-items-center bg-ink-950/30 transition group-hover/video:bg-ink-950/10">
                  <span className="grid size-12 place-items-center rounded-full bg-fg/95 text-ink-950 shadow-e2">
                    <Play className="ml-0.5 size-5 fill-current" aria-hidden="true" />
                  </span>
                </span>
              </div>
              <p className="mt-2.5 line-clamp-1 text-[0.9375rem] font-semibold text-fg" title={video.name}>
                {video.name}
              </p>
              <p className="mt-0.5 text-[0.8125rem] text-fg-muted">
                {VIDEO_TYPE_LABELS[video.type] ?? video.type}
              </p>
            </button>
          </li>
        ))}
      </ColumnRail>
      <TrailerModal
        title={title}
        video={selected}
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      />
    </>
  );
}
