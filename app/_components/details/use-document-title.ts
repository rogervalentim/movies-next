"use client";

import { useEffect } from "react";

/**
 * Rede de segurança do SEO: se a busca no servidor falhou (o generateMetadata caiu no título genérico),
 * atualiza o título da aba quando o cliente recebe os dados.
 */
export function useDocumentTitleFallback(title: string | null | undefined, serverHadData: boolean) {
  useEffect(() => {
    if (serverHadData || !title) return;
    document.title = `${title} | CineVerse`;
  }, [title, serverHadData]);
}
