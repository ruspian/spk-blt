import type { ReactNode } from "react";

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md bg-slate-200 motion-reduce:animate-none ${className}`}
    />
  );
}

export function LoadingShell({
  children,
  label = "Memuat halaman...",
}: {
  children: ReactNode;
  label?: string;
}) {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

export function SkeletonCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-5 ${className}`}
    >
      {children}
    </div>
  );
}

export function SkeletonHeader({ tombol = false }: { tombol?: boolean }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="w-full max-w-md">
        <Skeleton className="h-7 w-48 sm:h-8" />
        <Skeleton className="mt-3 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-2/3" />
      </div>
      {tombol ? <Skeleton className="h-10 w-36" /> : null}
    </div>
  );
}

export function SkeletonStats({ jumlah = 4 }: { jumlah?: number }) {
  return (
    <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {Array.from({ length: jumlah }, (_, i) => (
        <div
          key={i}
          className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
        >
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-3 h-7 w-14" />
          <Skeleton className="mt-3 h-3 w-24" />
        </div>
      ))}
    </div>
  );
}

const LEBAR_BARIS: ReadonlyArray<string> = [
  "w-full",
  "w-5/6",
  "w-11/12",
  "w-4/5",
  "w-full",
  "w-3/4",
];

export function SkeletonTable({
  kolom = 5,
  baris = 6,
  judul = true,
  className = "",
}: {
  kolom?: number;
  baris?: number;
  judul?: boolean;
  className?: string;
}) {
  const grid = { gridTemplateColumns: `repeat(${kolom}, minmax(0, 1fr))` };
  return (
    <SkeletonCard className={className}>
      {judul ? <Skeleton className="mb-4 h-5 w-40" /> : null}
      <div className="grid gap-3 border-b border-slate-100 pb-3" style={grid}>
        {Array.from({ length: kolom }, (_, i) => (
          <Skeleton key={i} className="h-3 w-3/4" />
        ))}
      </div>
      {Array.from({ length: baris }, (_, r) => (
        <div
          key={r}
          className="grid gap-3 border-b border-slate-50 py-3"
          style={grid}
        >
          {Array.from({ length: kolom }, (_, c) => (
            <Skeleton
              key={c}
              className={`h-4 ${LEBAR_BARIS[(r + c) % LEBAR_BARIS.length]}`}
            />
          ))}
        </div>
      ))}
    </SkeletonCard>
  );
}

export function SkeletonForm({
  isian = 6,
  className = "",
}: {
  isian?: number;
  className?: string;
}) {
  return (
    <SkeletonCard className={className}>
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: isian }, (_, i) => (
          <div key={i}>
            <Skeleton className="mb-2 h-4 w-28" />
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </div>
      <Skeleton className="mt-5 h-10 w-36" />
    </SkeletonCard>
  );
}
