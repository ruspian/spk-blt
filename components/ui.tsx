import type { ReactNode } from "react";
import type { SifatKriteria, StatusKelayakan } from "@/types/wp";

export const inputClass =
  "block min-h-11 w-full min-w-0 rounded-sm border border-teks-redup bg-panel px-3 py-2 text-base text-teks focus:border-garis focus:outline-none focus:ring-2 focus:ring-karat sm:text-sm";

export const labelClass = "mb-1 block text-sm font-semibold text-teks";

const tombolDasar =
  "inline-flex min-h-11 items-center justify-center rounded-sm border text-sm transition-colors motion-reduce:transition-none";

export const btnPrimary = `${tombolDasar} border-karat bg-karat px-4 py-2 font-semibold text-panel hover:border-garis hover:bg-garis disabled:cursor-not-allowed disabled:opacity-60`;

export const btnSecondary = `${tombolDasar} border-garis bg-panel px-3 py-2 font-medium text-teks hover:bg-strip`;

export const btnDanger = `${tombolDasar} border-karat bg-panel px-3 py-2 font-medium text-karat hover:bg-karat hover:text-panel`;

export const thClass =
  "whitespace-nowrap border-b border-garis bg-strip px-3 py-2 text-left text-sm font-semibold text-teks";

export const tdClass =
  "border-b border-garis-halus px-3 py-2 text-sm text-teks";

export const judulBagianClass = "font-judul text-lg font-semibold text-teks";

export const tautanClass =
  "font-semibold text-teks underline decoration-karat decoration-2 underline-offset-4 hover:text-karat";

export const selRapatClass = "md:px-1.5 xl:px-3";

// Sel tabel dengan padding yang menyempit di layar menengah.
export const thRapatClass = `${thClass} ${selRapatClass}`;
export const tdRapatClass = `${tdClass} ${selRapatClass}`;

export const angkaClass = "font-angka tabular-nums";

export function formatAngka(nilai: number, digit: number): string {
  return nilai.toLocaleString("id-ID", {
    minimumFractionDigits: digit,
    maximumFractionDigits: digit,
  });
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-sm border border-garis-halus bg-panel p-4 sm:p-5 ${className}`}
    >
      {children}
    </section>
  );
}

export function PageHeader({
  judul,
  deskripsi,
  aksi,
}: {
  judul: string;
  deskripsi?: string;
  aksi?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-garis pb-4">
      <div className="min-w-0 max-w-full">
        <h1 className="wrap-break-word font-judul text-2xl font-semibold text-teks sm:text-3xl">
          {judul}
        </h1>
        {deskripsi ? (
          <p className="mt-1.5 max-w-3xl text-sm text-teks-redup">
            {deskripsi}
          </p>
        ) : null}
      </div>
      {aksi ? <div className="flex flex-wrap gap-2">{aksi}</div> : null}
    </div>
  );
}

export function Alert({
  jenis,
  children,
}: {
  jenis: "error" | "info" | "peringatan";
  children: ReactNode;
}) {
  const warna =
    jenis === "error"
      ? "border-2 border-karat bg-panel"
      : jenis === "peringatan"
        ? "border border-garis bg-strip"
        : "border border-garis-halus bg-panel";
  return (
    <div
      role={jenis === "error" ? "alert" : undefined}
      className={`rounded-sm px-3 py-2 text-sm text-teks ${warna}`}
    >
      {children}
    </div>
  );
}

export function FieldError({ errors }: { errors?: ReadonlyArray<string> }) {
  if (!errors || errors.length === 0) return null;
  return (
    <p className="mt-1 text-xs font-semibold text-karat">{errors.join(". ")}</p>
  );
}

const LABEL_STATUS: Readonly<Record<StatusKelayakan, string>> = {
  SANGAT_LAYAK: "Sangat Layak",
  LAYAK: "Layak",
  TIDAK_LAYAK: "Tidak Layak",
};

const WARNA_STATUS: Readonly<Record<StatusKelayakan, string>> = {
  SANGAT_LAYAK: "border-pinus bg-pinus text-panel",
  LAYAK: "border-pinus bg-panel text-pinus",
  TIDAK_LAYAK: "border-garis-halus text-teks-redup",
};

export function labelStatus(status: StatusKelayakan): string {
  return LABEL_STATUS[status];
}

export function labelSifat(sifat: SifatKriteria): string {
  return sifat === "BENEFIT" ? "Benefit" : "Cost";
}

export function StatusBadge({
  status,
  cap = false,
}: {
  status: StatusKelayakan;
  cap?: boolean;
}) {
  const bentuk = cap
    ? "border-2 px-1.5 font-piksel text-sm leading-5 md:px-2 md:text-[0.95rem] print:border print:px-2 print:font-ui print:text-xs"
    : "border px-2 py-0.5 text-xs";
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-sm font-semibold print:border-black print:bg-transparent print:text-black ${bentuk} ${WARNA_STATUS[status]}`}
    >
      {LABEL_STATUS[status]}
    </span>
  );
}

export function Badge({
  children,
  warna = "slate",
}: {
  children: ReactNode;
  warna?: "slate" | "emerald" | "amber" | "sky";
}) {
  const kelas: Readonly<Record<"slate" | "emerald" | "amber" | "sky", string>> =
    {
      slate: "border-garis-halus text-teks-redup",
      emerald: "border-pinus text-pinus",
      amber: "border-garis bg-strip text-teks",
      sky: "border-garis text-teks",
    };
  return (
    <span
      className={`inline-flex rounded-sm border px-2 py-0.5 text-xs font-medium ${kelas[warna]}`}
    >
      {children}
    </span>
  );
}

export function SifatBadge({ sifat }: { sifat: SifatKriteria }) {
  return (
    <Badge warna={sifat === "BENEFIT" ? "emerald" : "amber"}>
      {labelSifat(sifat)}
    </Badge>
  );
}
