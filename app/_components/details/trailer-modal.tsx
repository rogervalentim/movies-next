"use client";

import type { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import type { TmdbVideo } from "../home/media-adapter";

interface TrailerModalProps {
  /** Título do filme/série, usado no nome acessível do diálogo e do iframe. */
  title: string;
  video: TmdbVideo | null;
  /** Elemento que abre o modal (renderizado com `asChild`). Opcional no modo controlado. */
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * Player do YouTube em diálogo Radix: foco preso no modal, `Esc` fecha,
 * o foco volta ao botão que abriu e o iframe é desmontado ao fechar (o vídeo para).
 */
export function TrailerModal({ title, video, trigger, open, onOpenChange }: TrailerModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="w-[calc(100%_-_2rem)] max-w-5xl gap-0 rounded-2xl border-line bg-ink-900 p-2 sm:rounded-2xl sm:p-3 [&>button]:right-3 [&>button]:top-3 [&>button]:z-10 [&>button]:grid [&>button]:size-9 [&>button]:place-items-center [&>button]:rounded-full [&>button]:bg-ink-950/80 [&>button]:text-fg [&>button]:opacity-100 sm:[&>button]:-right-3 sm:[&>button]:-top-3">
        <DialogHeader className="sr-only">
          <DialogTitle>
            {video?.name ? `${video.name} · ${title}` : `Trailer de ${title}`}
          </DialogTitle>
          <DialogDescription>Pressione Esc para fechar o vídeo.</DialogDescription>
        </DialogHeader>
        <div className="aspect-video overflow-hidden rounded-xl bg-black">
          {video ? (
            <iframe
              title={video.name ? `${video.name} (${title})` : `Trailer de ${title}`}
              src={`https://www.youtube-nocookie.com/embed/${video.key}?autoplay=1&rel=0`}
              className="h-full w-full border-0"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <p className="grid h-full place-items-center p-6 text-center text-fg-muted">
              Nenhum vídeo disponível para {title}.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
