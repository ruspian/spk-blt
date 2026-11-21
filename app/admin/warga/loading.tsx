import { LoadingShell, SkeletonHeader } from "@/components/skeleton";
import { SkeletonDaftarWarga, SkeletonFilterWarga } from "@/components/skeleton-halaman";

export default function Loading() {
  return (
    <LoadingShell label="Memuat data warga...">
      <SkeletonHeader tombol />
      <SkeletonFilterWarga />
      <SkeletonDaftarWarga />
    </LoadingShell>
  );
}
