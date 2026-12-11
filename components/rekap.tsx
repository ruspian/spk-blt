import { ReactNode } from "react";
export default function PosRekap({
  label,
  nilai,
  catatan,
  utama = false,
  icon,
}: {
  label: string;
  nilai: string;
  catatan?: string;
  utama?: boolean;
  icon: ReactNode;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-3 px-4 py-3 lg:flex-col lg:items-start lg:justify-start lg:gap-1 ${
        utama ? "bg-pinus text-panel" : "text-teks"
      }`}
    >
      <dt className="min-w-0">
        <span className="block text-sm font-semibold">{label}</span>
        {catatan ? (
          <span
            className={`block text-xs ${utama ? "text-panel" : "text-teks-redup"}`}
          >
            {catatan}
          </span>
        ) : null}
      </dt>
      <dd className="shrink-0 font-angka text-2xl font-semibold tabular-nums lg:order-first lg:text-3xl flex gap-4 items-center">
        <p>{icon}</p>
        <p>{nilai}</p>
      </dd>
    </div>
  );
}
