import Image from "next/image";
import type { ReactNode } from "react";
import {
  departmentLabel,
  formatLongDate,
  getAge,
} from "@/app/_components/details/details-format";
import type { TmdbPersonDetails } from "@/app/_components/details/details-types";
import { tmdbImage } from "@/app/_components/home/media-adapter";
import { ExpandableText } from "./expandable-text";

interface PersonHeaderProps {
  person: TmdbPersonDetails;
  /** Backdrop do trabalho mais conhecido: luz ambiente atrás do cabeçalho. */
  ambientBackdrop: string | null;
  creditsSummary: string | null;
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl border border-line bg-ink-900/70 px-4 py-3 backdrop-blur-md">
      <dt className="text-[0.8125rem] font-medium text-fg-subtle">{label}</dt>
      <dd className="mt-0.5 text-[0.9375rem] font-medium leading-snug text-fg tabular-nums">{children}</dd>
    </div>
  );
}

export function PersonHeader({ person, ambientBackdrop, creditsSummary }: PersonHeaderProps) {
  const department = departmentLabel(person.known_for_department);
  const age = getAge(person.birthday, person.deathday);
  const birth = formatLongDate(person.birthday);
  const death = formatLongDate(person.deathday);
  const biography = person.biography?.trim() ?? "";

  return (
    <section aria-labelledby="person-name" className="relative isolate overflow-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-[520px]" aria-hidden="true">
        {ambientBackdrop && (
          <Image
            src={tmdbImage(ambientBackdrop, "w1280")}
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-top opacity-30"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/60 via-ink-950/85 to-ink-950" />
      </div>

      <div className="page-container grid gap-8 pb-12 pt-28 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-14 lg:pb-16 lg:pt-36">
        <div className="relative aspect-[2/3] w-40 overflow-hidden rounded-2xl bg-ink-800 shadow-[0_40px_80px_-24px_rgb(0_0_0/0.95)] ring-1 ring-white/10 sm:w-full sm:self-start">
          {person.profile_path ? (
            <Image
              src={tmdbImage(person.profile_path, "w500")}
              alt={`Retrato de ${person.name}`}
              fill
              priority
              sizes="(max-width: 639px) 160px, (max-width: 1023px) 200px, 280px"
              className="object-cover"
            />
          ) : (
            <div
              className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-b from-ink-700 to-ink-800 p-4 text-center"
              role="img"
              aria-label={`${person.name} (sem foto)`}
            >
              <span className="font-display text-5xl font-semibold text-fg-subtle">
                {person.name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")}
              </span>
              <span className="text-xs text-fg-subtle">Sem foto</span>
            </div>
          )}
        </div>

        <div className="min-w-0 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5">
            {department && (
              <span className="inline-flex min-h-7 items-center rounded-full border border-white/15 bg-white/10 px-3 text-[0.8125rem] font-semibold text-fg backdrop-blur-md">
                {department}
              </span>
            )}
            {creditsSummary && (
              <span className="text-[0.8125rem] font-medium tabular-nums text-fg-muted">
                {creditsSummary}
              </span>
            )}
          </div>

          <h1
            id="person-name"
            className="mt-4 text-balance font-display text-[clamp(2.25rem,5vw,4.25rem)] font-bold leading-[0.95] tracking-[-0.03em] text-fg"
          >
            {person.name}
          </h1>

          {(birth || person.place_of_birth || death) && (
            <dl className="mt-6 grid gap-3 min-[520px]:grid-cols-2 lg:max-w-2xl">
              {birth && (
                <Fact label="Nascimento">
                  {birth}
                  {age !== null && !person.deathday && (
                    <span className="text-fg-muted"> · {age} anos</span>
                  )}
                </Fact>
              )}
              {death && (
                <Fact label="Falecimento">
                  {death}
                  {age !== null && <span className="text-fg-muted"> · aos {age} anos</span>}
                </Fact>
              )}
              {person.place_of_birth && (
                <Fact label="Local de nascimento">{person.place_of_birth}</Fact>
              )}
            </dl>
          )}

          <div className="mt-8">
            <h2 className="text-[0.9375rem] font-semibold text-fg">Biografia</h2>
            {biography ? (
              <ExpandableText text={biography} className="mt-2 max-w-[68ch]" />
            ) : (
              <p className="mt-2 max-w-[68ch] text-fg-muted">
                Ainda não há uma biografia em português para {person.name}.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
