import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DetailsShell } from "@/app/_components/details/details-shell";
import {
  buildDetailMetadata,
  getTmdbDetails,
  parseRouteId,
} from "@/app/_components/details/details-server";
import type { TmdbPersonDetails } from "@/app/_components/details/details-types";
import { PersonDetailsView } from "./_components/person-details-view";

interface PersonPageProps {
  params: { id: string };
}

export async function generateMetadata({ params }: PersonPageProps): Promise<Metadata> {
  const id = parseRouteId(params.id);
  const person = id ? (await getTmdbDetails<TmdbPersonDetails>(`person/${id}`)).data : null;
  if (!person) return { title: "Perfil" };

  return buildDetailMetadata({
    title: person.name,
    description:
      person.biography?.trim() ||
      `Filmografia, biografia e trabalhos mais conhecidos de ${person.name}.`,
    imagePath: person.profile_path,
    path: `/person/${id}`,
    type: "profile",
  });
}

export default async function PersonPage({ params }: PersonPageProps) {
  const id = parseRouteId(params.id);
  if (!id) notFound();

  const { data: person, missing } = await getTmdbDetails<TmdbPersonDetails>(`person/${id}`);
  if (missing) notFound();

  return (
    <DetailsShell>
      <PersonDetailsView id={id} initialData={person} />
    </DetailsShell>
  );
}
