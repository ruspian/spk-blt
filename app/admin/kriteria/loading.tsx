import { LoadingShell, SkeletonForm, SkeletonHeader, SkeletonTable } from "@/components/skeleton";

export default function Loading() {
  return (
    <LoadingShell label="Memuat kriteria...">
      <SkeletonHeader />
      <SkeletonTable kolom={6} baris={5} judul={false} className="mb-5" />
      <SkeletonForm isian={4} />
    </LoadingShell>
  );
}
