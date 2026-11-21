import { LoadingShell, SkeletonForm, SkeletonHeader } from "@/components/skeleton";

export default function Loading() {
  return (
    <LoadingShell label="Memuat formulir...">
      <SkeletonHeader />
      <SkeletonForm isian={8} />
    </LoadingShell>
  );
}
