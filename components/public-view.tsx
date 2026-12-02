import Link from "next/link";
import type { ReactNode } from "react";
import { PrintButton } from "@/components/print-button";
import { TautanMuat } from "@/components/tautan-muat";
import { Alert, btnSecondary } from "@/components/ui";
import { FilterPublik } from "@/types/publik";
import { bangunUrlPublik } from "@/lib/url";

function chip(aktif: boolean): string {
  const dasar =
    "min-h-11 max-w-full wrap-break-word rounded-sm border px-4 py-2 text-center text-sm font-semibold transition-colors motion-reduce:transition-none";
  return aktif
    ? `${dasar} border-garis bg-garis text-panel`
    : `${dasar} border-teks-redup bg-panel text-teks hover:border-garis hover:bg-strip`;
}

export function PublicHeader() {
  return (
    <header className="no-print border-b-2 border-garis bg-panel">
      <div className="mx-auto max-w-5xl px-4 pb-4 pt-3 sm:pb-5">
        <div className="flex items-center justify-between gap-3 border-b border-garis-halus pb-3">
          <p className="min-w-0 text-sm font-semibold text-teks-redup">
            Pemerintah Desa Banuroja
          </p>
          <Link href="/" className={`${btnSecondary} shrink-0`}>
            Kembali
          </Link>
        </div>
        <h1 className="mt-3 max-w-2xl font-judul text-2xl font-semibold text-teks sm:text-3xl">
          Daftar Hasil Perankingan Penerima BLT
        </h1>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="mx-auto max-w-5xl px-4 pb-8 text-center text-sm text-teks-redup">
      <p className="border-t border-garis-halus pt-4">
        Sistem Pendukung Keputusan ini hanya sebagai alat bantu, bukan penentu
        mutlak. Hasil perankingan dapat berubah setelah musyawarah desa.
      </p>
    </footer>
  );
}

export function PublicView({
  filter,
  dusunId,
  isi,
}: {
  filter: FilterPublik;
  dusunId: string | undefined;
  isi: ReactNode;
}) {
  const { periodeTerpilih } = filter;

  return (
    <div className="min-h-dvh">
      <PublicHeader />

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
        {!periodeTerpilih ? (
          <Alert jenis="info">
            Belum ada hasil perankingan yang dipublikasikan. Silakan kembali
            setelah musyawarah desa.
          </Alert>
        ) : (
          <>
            <div className="hidden border-b-2 border-black pb-2 text-center print:block">
              <p className="text-xs font-semibold uppercase tracking-widest">
                Pemerintah Desa Banuroja
              </p>
              <p className="text-base font-bold uppercase">
                Daftar Penerima BLT — {periodeTerpilih.nama}
              </p>
            </div>

            <div className="no-print border border-garis bg-panel">
              <div className="space-y-4 p-4 sm:p-5">
                <div role="group" aria-label="Pilih periode">
                  <p className="mb-2 text-sm font-semibold text-teks">
                    Periode
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {filter.daftarPeriode.map((p) => (
                      <TautanMuat
                        key={p.id}
                        href={bangunUrlPublik(p.id, dusunId)}
                        className={chip(p.id === periodeTerpilih.id)}
                        aktif={p.id === periodeTerpilih.id}
                      >
                        {p.nama}
                      </TautanMuat>
                    ))}
                  </div>
                </div>

                <div role="group" aria-label="Pilih dusun">
                  <p className="mb-2 text-sm font-semibold text-teks">Dusun</p>
                  <div className="flex flex-wrap gap-2">
                    <TautanMuat
                      href={bangunUrlPublik(periodeTerpilih.id, undefined)}
                      className={chip(dusunId === undefined)}
                      aktif={dusunId === undefined}
                    >
                      Semua
                    </TautanMuat>
                    {filter.daftarDusun.map((d) => (
                      <TautanMuat
                        key={d.id}
                        href={bangunUrlPublik(periodeTerpilih.id, d.id)}
                        className={chip(dusunId === d.id)}
                        aktif={dusunId === d.id}
                      >
                        {d.nama}
                      </TautanMuat>
                    ))}
                  </div>
                </div>
              </div>

              <p className="border-t border-garis-halus bg-strip px-4 py-3 text-sm text-teks-redup sm:px-5">
                Penilaian memakai metode Weighted Product. Hanya warga berusia
                minimal {periodeTerpilih.usiaMinimal} tahun yang diikutkan. NIK
                disamarkan untuk melindungi data pribadi.
                {periodeTerpilih.dihitungPada
                  ? ` Diperbarui ${periodeTerpilih.dihitungPada.toLocaleString("id-ID")}.`
                  : ""}
              </p>
            </div>

            <div className="no-print flex sm:justify-end">
              <PrintButton />
            </div>

            {isi}
          </>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
