import {
  LoadingShell,
  Skeleton,
  SkeletonCard,
  SkeletonHeader,
  SkeletonStats,
  SkeletonTable,
} from "@/components/skeleton";

export function SkeletonDaftarWarga() {
  return <SkeletonTable kolom={7} baris={8} judul={false} />;
}

export function SkeletonFilterWarga() {
  return (
    <SkeletonCard className="mb-5">
      <div className="flex flex-wrap items-end gap-3">
        <Skeleton className="h-10 min-w-48 flex-1" />
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-10 w-24" />
      </div>
    </SkeletonCard>
  );
}

export function SkeletonDashboard() {
  return (
    <LoadingShell label="Memuat dashboard...">
      <SkeletonHeader tombol />
      <SkeletonStats />
      <SkeletonCard className="mb-5">
        <Skeleton className="mb-4 h-5 w-56" />
        <div className="space-y-3">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-5 w-full" />
          ))}
        </div>
      </SkeletonCard>
      <SkeletonPeringkat baris={5} />
      <SkeletonTable kolom={6} baris={5} className="hidden md:block" />
    </LoadingShell>
  );
}

/** Baris peringkat versi HP: nomor, dua baris teks, dan cap status */
function SkeletonPeringkat({ baris }: { baris: number }) {
  return (
    <SkeletonCard className="md:hidden">
      <Skeleton className="mb-3 h-5 w-32" />
      {Array.from({ length: baris }, (_, i) => (
        <div
          key={i}
          className="grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-2 border-b border-garis-halus py-3"
        >
          <Skeleton className="mx-auto h-5 w-5" />
          <div>
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="mt-2 h-3 w-1/2" />
          </div>
          <Skeleton className="h-7 w-24" />
        </div>
      ))}
    </SkeletonCard>
  );
}

export function SkeletonIsiPublik() {
  return (
    <LoadingShell label="Memuat data bansos...">
      <div className="space-y-5">
        <SkeletonPeringkat baris={6} />
        <div className="hidden space-y-5 md:block">
          <SkeletonTable kolom={4} baris={4} />
          <SkeletonTable kolom={5} baris={5} />
        </div>
      </div>
    </LoadingShell>
  );
}

export function SkeletonFilterPublik() {
  return (
    <SkeletonCard>
      <Skeleton className="mb-3 h-4 w-16" />
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-11 w-full max-w-64" />
      </div>
      <Skeleton className="mb-3 mt-5 h-4 w-14" />
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-11 w-24" />
        ))}
      </div>
    </SkeletonCard>
  );
}
