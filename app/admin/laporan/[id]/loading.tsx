import { LoadingShell, Skeleton, SkeletonCard, SkeletonTable } from "@/components/skeleton";

export default function Loading() {
  return (
    <LoadingShell label="Menyiapkan laporan...">
      <SkeletonCard>
        <div className="mx-auto mb-6 flex max-w-md flex-col items-center gap-2">
          <Skeleton className="h-3 w-40" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <SkeletonTable kolom={4} baris={4} className="mb-4 border-0 p-0 sm:p-0" />
        <SkeletonTable kolom={4} baris={4} className="border-0 p-0 sm:p-0" />
      </SkeletonCard>
    </LoadingShell>
  );
}
