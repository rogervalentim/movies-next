interface CatalogErrorStateProps {
  title: string;
  description?: string;
  onRetry: () => void;
}

/** Falha de rede/TMDB nas grades (catálogo, listas temáticas e busca). */
export function CatalogErrorState({
  title,
  description = "Verifique sua conexão e tente de novo.",
  onRetry,
}: CatalogErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex min-h-[22rem] flex-col items-start justify-center rounded-2xl border border-line bg-ink-900 p-6 sm:p-8"
    >
      <p className="font-semibold text-fg">{title}</p>
      <p className="mt-1 text-sm text-fg-muted">{description}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex min-h-11 items-center rounded-full border border-line bg-ink-800 px-5 text-sm font-semibold text-fg transition hover:bg-ink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        Tentar novamente
      </button>
    </div>
  );
}
