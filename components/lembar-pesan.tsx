import type { ReactNode } from "react";

/** Lembar pemberitahuan untuk halaman tidak ditemukan dan halaman galat */
export function LembarPesan({
  cap,
  judul,
  pesan,
  aksi,
  catatan,
}: {
  /** Satu kata pendek pada cap stempel */
  cap: string;
  judul: string;
  pesan: string;
  aksi: ReactNode;
  catatan?: string;
}) {
  return (
    <div className="masuk mx-auto w-full max-w-md border-2 border-garis bg-panel">
      <div className="flex justify-end border-b border-garis bg-strip px-5 py-4">
        <span
          aria-hidden="true"
          className="-rotate-6 select-none border-2 border-karat px-3 font-piksel text-2xl font-bold leading-10 text-karat"
        >
          {cap}
        </span>
      </div>
      <div className="p-5">
        <h1 className="font-judul text-2xl font-semibold text-teks">{judul}</h1>
        <p className="mt-2 text-sm text-teks-redup">{pesan}</p>
        {catatan ? (
          <p className="mt-2 break-all font-angka text-xs text-teks-redup">
            {catatan}
          </p>
        ) : null}
        <div className="mt-5 flex flex-wrap gap-2">{aksi}</div>
      </div>
    </div>
  );
}
