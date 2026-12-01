import {
  LoadingShell,
  Skeleton,
  SkeletonCard,
  SkeletonForm,
  SkeletonHeader,
} from "@/components/skeleton";

export default function Loading() {
  return (
    <LoadingShell label="Memuat periode...">
      <SkeletonHeader />
      <SkeletonCard className="mb-5">
        <Skeleton className="h-5 w-full max-w-80" />
        <Skeleton className="mt-3 h-4 w-full max-w-md" />
        <div className="mt-3 grid grid-cols-2 gap-2 sm:flex">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-11 sm:w-28" />
          ))}
        </div>
      </SkeletonCard>
      <SkeletonForm isian={6} />
    </LoadingShell>
  );
}
