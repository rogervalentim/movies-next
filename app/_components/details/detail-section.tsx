"use client";

import { type ReactNode, useId } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../_lib/utils";
import { useRail } from "../home/use-rail";
import { sectionTitle } from "./detail-styles";

interface DetailSectionProps {
  id?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode | ((headingId: string) => ReactNode);
  className?: string;
}

/** Seção do corpo da página de detalhe: H2 em display + ações à direita. */
export function DetailSection({
  id,
  title,
  description,
  actions,
  children,
  className,
}: DetailSectionProps) {
  const headingId = useId();
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn("scroll-mt-24", className)}
    >
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 id={headingId} className={sectionTitle}>
            {title}
          </h2>
          {description && <p className="mt-1 text-sm text-fg-muted">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      {typeof children === "function" ? children(headingId) : children}
    </section>
  );
}

export const railControlClass =
  "grid size-11 place-items-center rounded-full border border-line bg-ink-900/70 text-fg backdrop-blur-md transition hover:border-white/20 hover:bg-ink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-ink-900/70";

interface ColumnRailProps {
  id?: string;
  title: string;
  description?: ReactNode;
  /** Muda quando o conteúdo muda; reinicia a rolagem e recalcula os controles. */
  contentKey: unknown;
  children: ReactNode;
  busy?: boolean;
  extraActions?: ReactNode;
}

/**
 * Trilho horizontal contido na coluna principal (elenco, vídeos, fotos).
 * Mesma mecânica dos trilhos da Home: snap, teclado e botões ‹ › com estado disabled.
 */
export function ColumnRail({
  id,
  title,
  description,
  contentKey,
  children,
  busy = false,
  extraActions,
}: ColumnRailProps) {
  const rail = useRail(contentKey);

  return (
    <DetailSection
      id={id}
      title={title}
      description={description}
      actions={
        <>
          {extraActions}
          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              className={railControlClass}
              onClick={rail.scrollPrev}
              disabled={!rail.canScrollPrev}
              aria-label={`Rolar ${title} para a esquerda`}
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              className={railControlClass}
              onClick={rail.scrollNext}
              disabled={!rail.canScrollNext}
              aria-label={`Rolar ${title} para a direita`}
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        </>
      }
    >
      <ul
        ref={rail.ref}
        role="list"
        aria-label={title}
        aria-busy={busy}
        tabIndex={0}
        className="scrollbar-none -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2 pt-1 outline-none [overscroll-behavior-x:contain] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/60 sm:gap-4"
      >
        {children}
      </ul>
    </DetailSection>
  );
}

/** Painel de estado (vazio/erro) com o mesmo visual dos trilhos da Home. */
export function SectionNotice({
  children,
  onRetry,
}: {
  children: ReactNode;
  onRetry?: () => void;
}) {
  return (
    <div className="flex min-h-32 flex-col items-start justify-center gap-3 rounded-2xl border border-dashed border-line px-6 py-6 text-fg-muted">
      <p>{children}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-11 items-center rounded-full border border-line bg-ink-800 px-5 text-sm font-semibold text-fg transition hover:bg-ink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          Tentar novamente
        </button>
      )}
    </div>
  );
}
