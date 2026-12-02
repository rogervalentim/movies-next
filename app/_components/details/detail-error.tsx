import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { primaryCta, secondaryCta } from "./detail-styles";

interface DetailErrorProps {
  title: string;
  description: string;
  onRetry?: () => void;
}

/** Estado de erro das páginas de detalhe, no visual "Sala escura" (painel ink-900, raio 16px). */
export function DetailError({ title, description, onRetry }: DetailErrorProps) {
  return (
    <div className="page-container flex min-h-[70vh] items-center pb-16 pt-32">
      <div role="alert" className="max-w-xl rounded-2xl border border-line bg-ink-900 p-6 sm:p-10">
        <h1 className="font-display text-[1.75rem] font-semibold leading-tight tracking-[-0.015em] text-fg sm:text-[2.25rem]">
          {title}
        </h1>
        <p className="mt-3 text-fg-muted">{description}</p>
        <div className="mt-7 flex flex-col gap-3 min-[460px]:flex-row">
          {onRetry && (
            <button type="button" onClick={onRetry} className={primaryCta}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Tentar novamente
            </button>
          )}
          <Link href="/" className={onRetry ? secondaryCta : primaryCta}>
            Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}
