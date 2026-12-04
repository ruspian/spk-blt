import Link from "next/link";
import type { ReactNode } from "react";
import { CtaLink } from "@/components/cta-link";
import { MesinStempel } from "@/components/landing/mesin-stempel";
import { StatusBadge } from "@/components/ui";
import { StatusKelayakan } from "@/types/wp";
import { auth } from "@/auth";

const ARTI_STATUS: ReadonlyArray<{ status: StatusKelayakan; arti: string }> = [
  {
    status: "SANGAT_LAYAK",
    arti: "Masuk kuota penerima di dusunnya pada periode ini.",
  },
  { status: "LAYAK", arti: "Cadangan, berada tepat di bawah kuota penerima." },
  {
    status: "TIDAK_LAYAK",
    arti: "Peringkatnya di luar kuota penerima dan cadangan.",
  },
];

const FAKTA: ReadonlyArray<{ judul: string; isi: string }> = [
  {
    judul: "Kriteria sama untuk semua warga",
    isi: "Kriteria dan bobot penilaian ditampilkan di halaman daftar penerima, sehingga siapa pun bisa memeriksanya.",
  },
  {
    judul: "Ada batas usia minimum",
    isi: "Hanya warga yang memenuhi batas usia yang ditetapkan desa yang ikut dinilai.",
  },
  {
    judul: "Kuota ditetapkan per dusun",
    isi: "Jumlah penerima tiap dusun menyesuaikan anggaran desa dan bisa berbeda pada setiap periode.",
  },
];

export async function LandingView({ info }: { info: ReactNode }) {
  const session = await auth();
  console.log("session", session);

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-arsip text-teks">
      <header className="border-b border-garis bg-panel">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:px-6 lg:px-10">
          <p className="min-w-0 font-judul text-base font-semibold leading-tight sm:text-lg">
            Pemerintah Desa Banuroja
          </p>
          {!session ? (
            <Link
              href="/login"
              className="inline-flex min-h-11 shrink-0 items-center rounded-sm border border-garis px-3 text-sm font-semibold transition-colors hover:bg-garis hover:text-panel motion-reduce:transition-none"
            >
              Login admin
            </Link>
          ) : (
            <Link
              href="/admin"
              className="inline-flex min-h-11 shrink-0 items-center rounded-sm border border-garis px-3 text-sm font-semibold transition-colors hover:bg-garis hover:text-panel motion-reduce:transition-none"
            >
              Dashboard
            </Link>
          )}
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start lg:gap-10 lg:px-10 lg:py-12">
          <div className="min-w-0 lg:pt-6">
            <h1 className="masuk font-judul text-[2rem] font-bold leading-[1.15] sm:text-4xl xl:text-5xl">
              Daftar penerima BLT Desa Banuroja, terbuka untuk semua warga
            </h1>
            <p className="masuk mt-4 max-w-lg text-teks-redup [animation-delay:70ms]">
              Setiap warga dinilai dengan kriteria dan bobot yang sama, lalu
              diurutkan per dusun. Lihat daftarnya lewat tombol di bawah.
            </p>
            <div className="masuk mt-6 [animation-delay:140ms]">
              <CtaLink
                href="/cek-penerima"
                teksMuat="Membuka data penerima..."
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-sm border border-karat bg-karat px-8 py-3 text-base font-semibold text-panel transition-colors hover:border-garis hover:bg-garis motion-reduce:transition-none sm:w-auto"
              >
                Lihat Penerima
              </CtaLink>
            </div>
            <div className="masuk mt-6 max-w-lg border border-garis-halus border-l-4 border-l-garis bg-strip px-4 py-3 [animation-delay:210ms]">
              {info}
            </div>
          </div>

          <div className="masuk min-w-0 [animation-delay:280ms]">
            <MesinStempel />
          </div>
        </div>

        <div className="border-t border-garis">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:px-6 lg:grid-cols-2 lg:px-10 lg:py-14">
            <section aria-labelledby="judul-cara-baca">
              <h2
                id="judul-cara-baca"
                className="text-xl font-semibold sm:text-2xl"
              >
                Cara membaca hasil
              </h2>
              <p className="mt-2 text-teks-redup">
                Pilih periode dan dusun, lalu lihat status di samping nama
                warga.
              </p>
              <dl className="mt-5 border-t border-garis">
                {ARTI_STATUS.map(({ status, arti }) => (
                  <div
                    key={status}
                    className="grid gap-x-4 gap-y-1 border-b border-garis-halus py-3 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:items-center"
                  >
                    <dt>
                      <StatusBadge status={status} />
                    </dt>
                    <dd className="text-sm">{arti}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm text-teks-redup">
                NIK hanya tampil sebagian untuk melindungi data pribadi.
                Keputusan akhir ditetapkan melalui musyawarah desa.
              </p>
            </section>

            <section aria-labelledby="judul-aturan">
              <h2
                id="judul-aturan"
                className="text-xl font-semibold sm:text-2xl"
              >
                Aturan penilaian
              </h2>
              <p className="mt-2 text-teks-redup">
                Perhitungan memakai metode Weighted Product. Tiap nilai warga
                dipangkatkan sesuai bobot kriterianya, hasilnya dikalikan, lalu
                diurutkan dari yang tertinggi.
              </p>
              <dl className="mt-5 border-t border-garis">
                {FAKTA.map((fakta) => (
                  <div
                    key={fakta.judul}
                    className="border-b border-l-4 border-b-garis-halus border-l-transparent py-3 pl-3 transition-[border-color,background-color] hover:border-l-karat hover:bg-panel motion-reduce:transition-none"
                  >
                    <dt className="font-semibold">{fakta.judul}</dt>
                    <dd className="mt-0.5 text-sm text-teks-redup">
                      {fakta.isi}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </div>
      </main>

      <footer className="border-t border-garis bg-strip">
        <p className="mx-auto max-w-6xl px-4 py-5 text-sm md:px-6 lg:px-10">
          Pemerintah Desa Banuroja
        </p>
      </footer>
    </div>
  );
}
