import { Clapperboard, RotateCcw } from "lucide-react";

interface EmptyCatalogStateProps {
  title: string;
  description: string;
  onReset: () => void;
  /** Rótulo do botão de ação (padrão: "Limpar filtros"). */
  actionLabel?: string;
}

export function EmptyCatalogState({
  title,
  description,
  onReset,
  actionLabel = "Limpar filtros",
}: EmptyCatalogStateProps) {
  return (
    <div className="flex min-h-[22rem] flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-ink-900/50 px-6 py-12 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-ink-800 ring-1 ring-line">
        <Clapperboard className="size-6 text-fg-muted" aria-hidden="true" />
      </span>
      <h2 className="mt-5 font-display text-xl font-semibold tracking-[-0.015em] text-fg sm:text-2xl">
        {title}
      </h2>
      <p className="mt-2 max-w-[46ch] text-sm text-fg-muted sm:text-[0.9375rem]">
        {description}
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-fg px-5 text-sm font-semibold text-ink-950 transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950"
      >
        <RotateCcw className="size-4" aria-hidden="true" />
        {actionLabel}
      </button>
    </div>
  );
}
