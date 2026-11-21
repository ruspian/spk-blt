import { Suspense } from "react";
import { SkeletonDashboard } from "@/components/skeleton-halaman";
import DashboardIsi from "@/components/dashboard-isi";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ semua?: string }>;
}) {
  const sp = await searchParams;
  const semua = sp.semua === "1";
  return (
    <Suspense
      key={semua ? "semua" : "ringkas"}
      fallback={<SkeletonDashboard />}
    >
      <DashboardIsi semua={semua} />
    </Suspense>
  );
}
