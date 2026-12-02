import type { ReactNode } from "react";

/** Cabeçalho da busca: título editorial + slot da barra. Usado também pelo fallback do servidor. */
export function SearchHero({ children }: { children: ReactNode }) {
  return (
    <header className="relative isolate">
      {/* Luz ambiente discreta atrás do campo: a barra é o protagonista da página. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(50%_70%_at_25%_0%,rgb(229_9_20/0.10),transparent_70%)]"
      />
      <div className="page-container pb-8 pt-24 sm:pb-10 sm:pt-28 lg:pt-32">
        <div className="max-w-3xl">
          <h1 className="font-display text-[2rem] font-bold leading-[1.05] tracking-[-0.03em] text-fg sm:text-[2.75rem] lg:text-[3.25rem]">
            Buscar
          </h1>
          <p className="mt-2 max-w-[56ch] text-[0.9375rem] text-fg-muted sm:text-base">
            Filmes, séries e as pessoas por trás deles, num só lugar.
          </p>
          <div className="mt-6 sm:mt-8">{children}</div>
        </div>
      </div>
    </header>
  );
}
