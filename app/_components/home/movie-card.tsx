import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { cn } from "../../_lib/utils";
import { type MediaCardData, formatRating, tmdbImage } from "./media-adapter";

/** Largura de um card no trilho: ~2,3 cards no mobile até ~6,5 em telas largas. */
export const CARD_WIDTH_CLASS =
  "w-[40vw] min-[430px]:w-[36vw] sm:w-[26vw] md:w-[21vw] lg:w-[16.5vw] 2xl:w-[13.5vw] min-[1800px]:w-[230px]";

/** Altura fixa do bloco de texto para alinhar todos os cards (e os numerais do Top 10). */
export const TEXT_BLOCK_CLASS = "h-[3.75rem] pt-3";

const CARD_SIZES =
  "(max-width: 429px) 40vw, (max-width: 639px) 36vw, (max-width: 767px) 26vw, (max-width: 1023px) 21vw, (max-width: 1535px) 17vw, 230px";

interface MovieCardProps {
  item: MediaCardData;
  /** Posição no ranking; quando presente, o card ganha o numeral do Top 10. */
  rank?: number;
}

export function MovieCard({ item, rank }: MovieCardProps) {
  const { title, year, rating, posterPath, href, mediaLabel } = item;
  const accessibleLabel = [
    rank ? `${rank}º lugar:` : null,
    title,
    year ? `(${year})` : null,
    rating ? `nota ${formatRating(rating)}` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <li className="flex shrink-0 snap-start items-end">
      {rank !== undefined && (
        <span
          aria-hidden="true"
          className="numeral-outline relative z-0 mb-[3.75rem] -mr-1.5 select-none font-display text-[5.5rem] font-extrabold leading-[0.78] tracking-[-0.06em] sm:-mr-2.5 sm:text-[8rem] lg:text-[9rem]"
        >
          {rank}
        </span>
      )}

      <Link
        href={href}
        aria-label={accessibleLabel}
        className={cn(
          CARD_WIDTH_CLASS,
          "group/card relative z-10 block rounded-[10px] outline-none transition-transform duration-150 active:scale-[0.98] motion-reduce:active:scale-100",
        )}
      >
        <div className="relative aspect-[2/3] overflow-hidden rounded-[10px] bg-ink-800 shadow-e1 ring-1 ring-line transition-[box-shadow] duration-200 group-hover/card:shadow-e2 group-hover/card:ring-white/20 group-focus-visible/card:ring-2 group-focus-visible/card:ring-brand group-focus-visible/card:ring-offset-[3px] group-focus-visible/card:ring-offset-ink-950">
          {posterPath ? (
            <Image
              src={tmdbImage(posterPath, "w500")}
              alt={`Pôster de ${title}`}
              fill
              sizes={CARD_SIZES}
              className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover/card:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover/card:scale-100"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-b from-ink-700 to-ink-800 p-4 text-center">
              <span className="font-display text-lg font-semibold leading-tight text-fg-muted">
                {title}
              </span>
            </div>
          )}

          {/* Revelação no hover/foco: só reforça o que já está abaixo do card. */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-ink-950/95 via-ink-950/60 to-transparent px-3 pb-3 pt-12 opacity-0 transition-opacity duration-200 group-hover/card:opacity-100 group-focus-visible/card:opacity-100">
            <span className="text-xs font-medium text-fg-muted">{mediaLabel}</span>
            <span className="rounded-full bg-fg px-3 py-1 text-xs font-semibold text-ink-950">
              Ver detalhes
            </span>
          </div>
        </div>

        <div className={TEXT_BLOCK_CLASS}>
          <h3
            className="truncate text-[0.9375rem] font-semibold leading-tight text-fg"
            title={title}
          >
            {title}
          </h3>
          <p className="mt-1 flex items-center gap-2.5 text-[0.8125rem] font-medium tabular-nums text-fg-muted">
            {rating !== null && (
              <span className="inline-flex items-center gap-1 text-marquee">
                <Star className="size-3.5 fill-current" aria-hidden="true" />
                {formatRating(rating)}
              </span>
            )}
            {year && <span>{year}</span>}
          </p>
        </div>
      </Link>
    </li>
  );
}
