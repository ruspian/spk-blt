import type { Metadata } from "next";
import { Suspense } from "react";
import { LandingView } from "@/components/landing-view";
import { ambilInfoBeranda } from "@/lib/services/publik";
import InfoKartu from "@/components/info-kartu";
import InfoSkeleton from "@/components/info-skeleton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "BLT Desa Banuroja",
};

async function InfoTerbaru() {
  const info = await ambilInfoBeranda();
  return <InfoKartu info={info} />;
}

export default function BerandaPage() {
  return (
    <LandingView
      info={
        <Suspense fallback={<InfoSkeleton />}>
          <InfoTerbaru />
        </Suspense>
      }
    />
  );
}
