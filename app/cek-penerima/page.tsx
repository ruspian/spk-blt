import { Suspense } from "react";
import HasilPublikAsync from "@/components/hasil-publik-async";
import { PublicView } from "@/components/public-view";
import { SkeletonIsiPublik } from "@/components/skeleton-halaman";
import { ambilFilterPublik } from "@/lib/services/publik";
import { SearchParamsPublik } from "@/types/penerima";

export const dynamic = "force-dynamic";

export default async function CekPenerimaPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsPublik>;
}) {
  const sp = await searchParams;
  const periodeId =
    typeof sp.periode === "string" && sp.periode !== ""
      ? sp.periode
      : undefined;
  const dusunId =
    typeof sp.dusun === "string" && sp.dusun !== "" ? sp.dusun : undefined;
  const semua = sp.semua === "1";

  const filter = await ambilFilterPublik(periodeId);
  const periode = filter.periodeTerpilih;

  return (
    <PublicView
      filter={filter}
      dusunId={dusunId}
      isi={
        periode ? (
          <Suspense
            key={`${periode.id}|${dusunId ?? ""}|${semua ? 1 : 0}`}
            fallback={<SkeletonIsiPublik />}
          >
            <HasilPublikAsync
              periodeId={periode.id}
              dusunId={dusunId}
              daftarDusun={filter.daftarDusun}
              semua={semua}
            />
          </Suspense>
        ) : null
      }
    />
  );
}
