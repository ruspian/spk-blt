import type { ReactNode } from "react";
import type { StatusKelayakan } from "@/lib/wp";

export const inputClass =
  // text-base di HP mencegah iOS memperbesar layar otomatis saat input difokuskan
  "block w-full min-w-0 rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 shadow-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 sm:text-sm";

export const labelClass = "mb-1 block text-sm font-medium text-slate-700";

export const btnPrimary =
  "inline-flex items-center justify-center rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60";

export const btnSecondary =
  "inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:py-1.5";

export const btnDanger =
  "inline-flex items-center justify-center rounded-md border border-red-300 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 sm:py-1.5";

export const thClass =
  "whitespace-nowrap border-b border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-600";

export const tdClass =
  "border-b border-slate-100 px-3 py-2 text-sm text-slate-800";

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
      className={`rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-5 ${className}`}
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
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0 max-w-full">
        <h1 className="wrap-break-words text-xl font-bold text-slate-900 sm:text-2xl">
          {judul}
        </h1>
        {deskripsi ? (
          <p className="mt-1 max-w-3xl text-sm text-slate-600">{deskripsi}</p>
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
      ? "border-red-200 bg-red-50 text-red-800"
      : jenis === "peringatan"
        ? "border-amber-200 bg-amber-50 text-amber-900"
        : "border-sky-200 bg-sky-50 text-sky-900";
  return (
    <div className={`rounded-md border px-3 py-2 text-sm ${warna}`}>
      {children}
    </div>
  );
}

export function FieldError({ errors }: { errors?: ReadonlyArray<string> }) {
  if (!errors || errors.length === 0) return null;
  return <p className="mt-1 text-xs text-red-600">{errors.join(". ")}</p>;
}

const LABEL_STATUS: Readonly<Record<StatusKelayakan, string>> = {
  SANGAT_LAYAK: "Sangat Layak",
  LAYAK: "Layak",
  TIDAK_LAYAK: "Tidak Layak",
};

const WARNA_STATUS: Readonly<Record<StatusKelayakan, string>> = {
  SANGAT_LAYAK: "bg-emerald-100 text-emerald-800 ring-emerald-600/20",
  LAYAK: "bg-sky-100 text-sky-800 ring-sky-600/20",
  TIDAK_LAYAK: "bg-slate-100 text-slate-700 ring-slate-500/20",
};

export function labelStatus(status: StatusKelayakan): string {
  return LABEL_STATUS[status];
}

export function StatusBadge({ status }: { status: StatusKelayakan }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-sm px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${WARNA_STATUS[status]}`}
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
      slate: "bg-slate-100 text-slate-700",
      emerald: "bg-emerald-100 text-emerald-800",
      amber: "bg-amber-100 text-amber-800",
      sky: "bg-sky-100 text-sky-800",
    };
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${kelas[warna]}`}
    >
      {children}
    </span>
  );
}

export function StatTile({
  label,
  nilai,
  catatan,
}: {
  label: string;
  nilai: string;
  catatan?: string;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{nilai}</p>
      {catatan ? (
        <p className="mt-0.5 text-xs text-slate-500">{catatan}</p>
      ) : null}
    </div>
  );
}
