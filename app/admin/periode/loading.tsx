import { LoadingShell, SkeletonForm, SkeletonHeader, SkeletonTable } from "@/components/skeleton";

export default function Loading() {
  return (
    <LoadingShell label="Memuat periode...">
      <SkeletonHeader />
      <SkeletonTable kolom={5} baris={3} judul={false} className="mb-5" />
      <SkeletonForm isian={6} />
    </LoadingShell>
  );
}
