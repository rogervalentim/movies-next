"use client";

import Image from "next/image";
import { ColumnRail } from "@/app/_components/details/detail-section";
import { usePersonImages } from "@/app/_components/details/use-details";
import { tmdbImage } from "@/app/_components/home/media-adapter";

/** Fotos de perfil (mesmo endpoint `person/{id}/images` de antes). Some quando não há fotos extras. */
export function PersonPhotos({ id, name }: { id: number; name: string }) {
  const query = usePersonImages(id);
  const photos = query.data?.slice(0, 16) ?? [];
  if (photos.length < 2) return null;

  return (
    <ColumnRail id="fotos" title="Fotos" contentKey={photos}>
      {photos.map((path, index) => (
        <li key={path} className="w-[34vw] shrink-0 snap-start min-[430px]:w-[30vw] sm:w-[160px]">
          <a
            href={tmdbImage(path, "original")}
            target="_blank"
            rel="noreferrer"
            className="group/photo block overflow-hidden rounded-[10px] outline-none ring-1 ring-line focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-[3px] focus-visible:ring-offset-ink-950"
            aria-label={`Abrir foto ${index + 1} de ${name} em tamanho original (nova aba)`}
          >
            <div className="relative aspect-[2/3] bg-ink-800">
              <Image
                src={tmdbImage(path, "w300")}
                alt={`Foto ${index + 1} de ${name}`}
                fill
                sizes="(max-width: 639px) 34vw, 160px"
                className="object-cover transition-transform duration-500 group-hover/photo:scale-[1.04] motion-reduce:transition-none"
              />
            </div>
          </a>
        </li>
      ))}
    </ColumnRail>
  );
}
