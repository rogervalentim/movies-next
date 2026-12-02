import { DetailsShell } from "@/app/_components/details/details-shell";
import { PersonDetailsSkeleton } from "@/app/_components/details/details-skeleton";

export default function Loading() {
  return (
    <DetailsShell>
      <PersonDetailsSkeleton />
    </DetailsShell>
  );
}
