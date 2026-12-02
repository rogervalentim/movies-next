import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../_lib/utils";

interface CatalogPaginationProps {
  currentPage: number;
  totalPages: number;
  /** Monta a URL de cada página preservando o restante da query (filtros, busca, aba). */
  hrefForPage: (page: number) => string;
  label?: string;
}

type PageToken = number | "gap-start" | "gap-end";

/** 1 … 4 5 [6] 7 8 … 42 — sempre a primeira, a última e duas vizinhas de cada lado. */
export function getPageTokens(current: number, total: number, siblings = 1): PageToken[] {
  if (total <= 5 + siblings * 2) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  const start = Math.max(2, current - siblings);
  const end = Math.min(total - 1, current + siblings);
  const tokens: PageToken[] = [1];
  if (start > 2) tokens.push("gap-start");
  for (let page = start; page <= end; page += 1) tokens.push(page);
  if (end < total - 1) tokens.push("gap-end");
  tokens.push(total);
  return tokens;
}

const itemClass =
  "grid h-11 min-w-11 place-items-center rounded-full px-3 text-sm font-semibold tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950";

function StepLink({
  page,
  hrefForPage,
  direction,
}: {
  page: number;
  hrefForPage: (page: number) => string;
  direction: "prev" | "next";
}) {
  const isPrev = direction === "prev";
  const Icon = isPrev ? ChevronLeft : ChevronRight;
  const label = isPrev ? "Página anterior" : "Próxima página";
  const content = (
    <>
      {isPrev && <Icon className="size-4" aria-hidden="true" />}
      <span className="hidden sm:inline">{isPrev ? "Anterior" : "Próxima"}</span>
      {!isPrev && <Icon className="size-4" aria-hidden="true" />}
    </>
  );
  const className = cn(
    itemClass,
    "flex gap-1 border border-line bg-ink-900 sm:px-4",
  );

  if (page < 1) {
    return (
      <span aria-disabled="true" aria-label={label} className={cn(className, "opacity-30")}>
        {content}
      </span>
    );
  }

  return (
    <Link
      href={hrefForPage(page)}
      scroll={false}
      aria-label={label}
      rel={isPrev ? "prev" : "next"}
      className={cn(className, "text-fg hover:border-white/20 hover:bg-ink-800")}
    >
      {content}
    </Link>
  );
}

export function CatalogPagination({
  currentPage,
  totalPages,
  hrefForPage,
  label = "Paginação do catálogo",
}: CatalogPaginationProps) {
  if (totalPages <= 1) return null;
  const current = Math.min(currentPage, totalPages);

  return (
    <nav aria-label={label} className="mt-12 flex flex-col items-center gap-3">
      <div className="flex items-center gap-1.5 sm:gap-2">
        <StepLink page={current > 1 ? current - 1 : 0} hrefForPage={hrefForPage} direction="prev" />

        <ol className="flex items-center gap-1">
          {getPageTokens(current, totalPages).map((token) =>
            typeof token === "number" ? (
              <li
                key={token}
                // No mobile, só a atual e as extremidades, para caber em 360px.
                className={cn(
                  token !== current && token !== 1 && token !== totalPages && "hidden sm:block",
                )}
              >
                {token === current ? (
                  <span
                    aria-current="page"
                    aria-label={`Página ${token}, atual`}
                    className={cn(itemClass, "bg-fg text-ink-950")}
                  >
                    {token}
                  </span>
                ) : (
                  <Link
                    href={hrefForPage(token)}
                    scroll={false}
                    aria-label={`Ir para a página ${token}`}
                    className={cn(itemClass, "text-fg-muted hover:bg-ink-800 hover:text-fg")}
                  >
                    {token}
                  </Link>
                )}
              </li>
            ) : (
              <li key={token} aria-hidden="true" className="grid h-11 w-6 place-items-center text-fg-subtle">
                …
              </li>
            ),
          )}
        </ol>

        <StepLink
          page={current < totalPages ? current + 1 : 0}
          hrefForPage={hrefForPage}
          direction="next"
        />
      </div>
      <p className="text-[0.8125rem] tabular-nums text-fg-subtle">
        Página {current} de {totalPages}
      </p>
    </nav>
  );
}
