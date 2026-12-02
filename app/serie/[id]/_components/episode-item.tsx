import { formatRating } from "@/app/_components/home/media-adapter";
import { formatDate } from "@/app/utils/format-date";
import { formatDuration } from "@/app/utils/format-duration";
import { CalendarDays, Clock3, ImageOff, Star } from "lucide-react";
import Image from "next/image";

interface EpisodeItemData {
  name: string;
  overview: string;
  air_date: string;
  episode_number: number;
  runtime: number | null;
  still_path: string | null;
  vote_average: number;
}

export function EpisodeItem({
  name,
  overview,
  air_date,
  episode_number,
  runtime,
  still_path,
  vote_average
}: EpisodeItemData) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-line bg-ink-900 shadow-e1 transition duration-300 hover:border-white/20">
      <div className="relative aspect-video overflow-hidden bg-ink-800">
        {still_path ? (
          <Image
            src={`https://image.tmdb.org/t/p/w780${still_path}`}
            alt={`Cena do episódio ${episode_number}: ${name}`}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-ink-700 to-ink-800 text-fg-subtle">
            <ImageOff className="size-8" />
            <span className="text-xs text-fg-muted">Imagem indisponível</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/75 via-transparent to-transparent" />
        <span className="absolute bottom-3 left-3 rounded-full bg-ink-950/80 px-2.5 py-1 text-xs font-semibold tabular-nums text-fg ring-1 ring-white/10 backdrop-blur-md">
          Ep. {String(episode_number).padStart(2, "0")}
        </span>
      </div>

      <div className="p-4 sm:p-5">
        <h4 className="text-[1.0625rem] font-semibold leading-snug text-fg">{name}</h4>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-fg-muted">
          {overview || "Sinopse ainda não disponível para este episódio."}
        </p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-fg-muted">
          {vote_average > 0 && (
            <span className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-line bg-ink-800 text-marquee px-2.5">
              <Star className="size-3.5 fill-current" />
              {formatRating(vote_average)}
            </span>
          )}
          {!!runtime && runtime > 0 && (
            <span className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-line bg-ink-800 px-2.5">
              <Clock3 className="size-3.5" /> {formatDuration(runtime)}
            </span>
          )}
          {air_date && (
            <span className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-line bg-ink-800 px-2.5">
              <CalendarDays className="size-3.5" /> {formatDate(air_date)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
