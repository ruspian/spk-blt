import { PublicFooter, PublicHeader } from "@/components/public-view";
import { SkeletonFilterPublik, SkeletonIsiPublik } from "@/components/skeleton-halaman";
import { LoadingShell } from "@/components/skeleton";

export default function Loading() {
  return (
    <div className="min-h-screen">
      <PublicHeader />
      <LoadingShell label="Memuat data bansos...">
        <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
          <SkeletonFilterPublik />
          <SkeletonIsiPublik />
        </main>
      </LoadingShell>
      <PublicFooter />
    </div>
  );
}
