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
      <SkeletonTable kolom={6} baris={4} className="mb-5" />
      <SkeletonTable kolom={6} baris={4} />
    </LoadingShell>
  );
}

export function SkeletonIsiPublik() {
  return (
    <LoadingShell label="Memuat data bansos...">
      <div className="space-y-5">
        <SkeletonTable kolom={4} baris={4} />
        <SkeletonTable kolom={5} baris={5} />
      </div>
    </LoadingShell>
  );
}

export function SkeletonFilterPublik() {
  return (
    <SkeletonCard>
      <Skeleton className="mb-3 h-4 w-16" />
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-9 w-52" />
        <Skeleton className="h-9 w-32" />
      </div>
      <Skeleton className="mb-3 mt-5 h-4 w-14" />
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-9 w-24" />
        ))}
      </div>
    </SkeletonCard>
  );
}
