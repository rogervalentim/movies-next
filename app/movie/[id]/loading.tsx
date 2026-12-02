import { DetailsShell } from "@/app/_components/details/details-shell";
import { MediaDetailsSkeleton } from "@/app/_components/details/details-skeleton";

export default function Loading() {
  return (
    <DetailsShell>
      <MediaDetailsSkeleton />
    </DetailsShell>
  );
}
