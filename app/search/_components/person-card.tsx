import Image from "next/image";
import Link from "next/link";
import { GRID_SIZES, TEXT_BLOCK_CLASS } from "@/app/_components/home/movie-card";
import { tmdbImage } from "@/app/_components/home/media-adapter";
import { type PersonCardData, initials } from "./search-data";

interface PersonCardProps {
  person: PersonCardData;
  priority?: boolean;
  /** Selo "Pessoa" no canto, para a aba "Todos" (par do "Filme"/"Série" do MovieCard). */
  showKind?: boolean;
}

/**
 * Card de pessoa com a mesma anatomia do MovieCard em grade: retrato 2:3, bloco de
 * texto de altura fixa (nome + departamento · obras) e revelação no hover/foco.
 */
export function PersonCard({ person, priority = false, showKind = false }: PersonCardProps) {
  const { name, profilePath, department, knownFor, href } = person;
  const works = knownFor.join(", ");
  const accessibleLabel = [
    name,
    department ? `· ${department}` : null,
    works ? `· conhecido(a) por ${works}` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <li className="min-w-0">
      <Link
        href={href}
        aria-label={accessibleLabel}
        className="group/card relative block w-full rounded-[10px] outline-none transition-transform duration-150 active:scale-[0.98] motion-reduce:active:scale-100"
      >
        <div className="relative aspect-[2/3] overflow-hidden rounded-[10px] bg-ink-800 shadow-e1 ring-1 ring-line transition-[box-shadow] duration-200 group-hover/card:shadow-e2 group-hover/card:ring-white/20 group-focus-visible/card:ring-2 group-focus-visible/card:ring-brand group-focus-visible/card:ring-offset-[3px] group-focus-visible/card:ring-offset-ink-950">
          {profilePath ? (
            <Image
              src={tmdbImage(profilePath, "w500")}
              alt={`Retrato de ${name}`}
              fill
              priority={priority}
              sizes={GRID_SIZES}
              className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover/card:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover/card:scale-100"
            />
          ) : (
            <div
              role="img"
              aria-label={`${name} (sem foto)`}
              className="flex h-full flex-col items-center justify-center gap-3 bg-[radial-gradient(120%_80%_at_50%_0%,theme(colors.ink.700),theme(colors.ink.800)_70%)] p-4 text-center"
            >
              <span className="grid size-20 place-items-center rounded-full bg-ink-950/50 font-display text-3xl font-semibold tracking-[-0.02em] text-fg-muted ring-1 ring-white/10 sm:size-24 sm:text-4xl">
                {initials(name)}
              </span>
              <span className="text-xs font-medium text-fg-subtle">Sem foto</span>
            </div>
          )}

          {showKind && (
            <span
              aria-hidden="true"
              className="absolute right-2 top-2 inline-flex h-6 items-center rounded-full bg-ink-950/60 px-2 text-xs font-semibold text-fg-muted ring-1 ring-white/10 backdrop-blur-md"
            >
              Pessoa
            </span>
          )}

          <div className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink-950 via-ink-950/85 to-ink-950/10 p-3 opacity-0 transition-opacity duration-200 group-hover/card:opacity-100 group-focus-visible/card:opacity-100">
            {knownFor.length > 0 && (
              <>
                <p className="text-xs font-medium text-fg-subtle">Conhecido(a) por</p>
                <ul className="mt-1 space-y-0.5 text-[0.8125rem] leading-snug text-fg/90">
                  {knownFor.map((title) => (
                    <li key={title} className="truncate">
                      {title}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <span className="mt-3 inline-flex w-fit rounded-full bg-fg px-3 py-1 text-xs font-semibold text-ink-950">
              Ver perfil
            </span>
          </div>
        </div>

        <div className={TEXT_BLOCK_CLASS}>
          <h3 className="truncate text-[0.9375rem] font-semibold leading-tight text-fg" title={name}>
            {name}
          </h3>
          <p
            className="mt-1 truncate text-[0.8125rem] font-medium text-fg-muted"
            title={works || undefined}
          >
            {department ?? "Pessoa"}
            {works && <span className="text-fg-subtle"> · {works}</span>}
          </p>
        </div>
      </Link>
    </li>
  );
}
