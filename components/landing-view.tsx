import Link from "next/link";
import type { ReactNode } from "react";
import { CtaLink } from "@/components/cta-link";
import { StatusBadge } from "@/components/ui";

const FAKTA: ReadonlyArray<{ judul: string; isi: string }> = [
  {
    judul: "Kriteria sama untuk semua warga",
    isi: "Kriteria dan bobot penilaian ditampilkan di halaman data bansos, sehingga siapa pun bisa memeriksanya.",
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

export function LandingView({ info }: { info: ReactNode }) {
  return (
    <div className="min-h-screen bg-kertas text-tinta">
      <section className="bg-hutan text-white bg-[repeating-linear-gradient(115deg,transparent_0_22px,rgba(255,255,255,0.035)_22px_23px)]">
        <div className="mx-auto max-w-5xl px-4 pb-12 pt-5 sm:pb-16">
          <header className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-emerald-100">
              Pemerintah Desa Banuroja
            </p>
            <Link
              href="/login"
              className="rounded-md px-3 py-2 text-sm ring-1 ring-jagung text-jagung hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jagung"
            >
              Login admin
            </Link>
          </header>

          <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-12">
            <div>
              <h1 className="max-w-xl text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl">
                Daftar penerima BLT Desa Banuroja, terbuka untuk semua warga
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-emerald-50/90">
                Setiap warga dinilai dengan kriteria dan bobot yang sama, lalu
                diurutkan per dusun. Lihat data penerima klik tombol dibawah.
              </p>

              <div className="mt-8">
                <CtaLink
                  href="/cek-penerima"
                  teksMuat="Membuka data penerima..."
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-jagung px-6 py-3.5 text-base font-bold text-tinta shadow-lg shadow-black/20 transition hover:brightness-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-hutan sm:w-auto"
                >
                  Lihat Penerima
                </CtaLink>
              </div>

              <div className="mt-6 max-w-lg border-l-2 border-jagung/70 pl-4">
                {info}
              </div>
            </div>

            <aside
              aria-labelledby="judul-cara-baca"
              className="rounded-xl bg-white p-5 text-tinta shadow-xl shadow-black/20 sm:p-6"
            >
              <h2 id="judul-cara-baca" className="text-lg font-bold">
                Cara membaca hasil
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Pilih periode dan dusun, cari nama, lalu lihat statusnya.
              </p>

              <dl className="mt-5 space-y-4">
                <div>
                  <dt>
                    <StatusBadge status="SANGAT_LAYAK" />
                  </dt>
                  <dd className="mt-1.5 text-sm text-slate-700">
                    Masuk kuota penerima di dusunnya pada periode ini.
                  </dd>
                </div>
                <div>
                  <dt>
                    <StatusBadge status="LAYAK" />
                  </dt>
                  <dd className="mt-1.5 text-sm text-slate-700">
                    Berada tepat di bawah kuota penerima.
                  </dd>
                </div>
                <div>
                  <dt>
                    <StatusBadge status="TIDAK_LAYAK" />
                  </dt>
                  <dd className="mt-1.5 text-sm text-slate-700">
                    Peringkatnya di luar kuota penerima.
                  </dd>
                </div>
              </dl>

              <p className="mt-5 border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-500">
                NIK hanya tampil sebagian untuk melindungi data pribadi.
                Keputusan akhir ditetapkan melalui musyawarah desa.
              </p>
            </aside>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12">
        <h2 className="text-xl font-bold sm:text-2xl">
          Bagaimana hasil ini dibuat
        </h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          Perhitungan memakai metode Weighted Product, tiap kriteria diberi
          bobot, nilai warga dikalikan sesuai bobot itu, lalu hasilnya diurutkan
          dari yang tertinggi.
        </p>
        <dl className="mt-8 grid gap-6 sm:grid-cols-3">
          {FAKTA.map((fakta) => (
            <div key={fakta.judul} className="border-l-4 border-daun pl-4">
              <dt className="font-semibold">{fakta.judul}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-slate-600">
                {fakta.isi}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-sm text-slate-500">
          <p>Pemerintah Desa Banuroja</p>
        </div>
      </footer>
    </div>
  );
}
