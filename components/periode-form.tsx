"use client";

import Link from "next/link";
import { useActionState } from "react";
import { simpanPeriode } from "@/app/actions/periode";
import type { DusunOpsi } from "@/types/warga";
import { SubmitButton } from "@/components/submit-button";
import {
  Alert,
  btnSecondary,
  FieldError,
  inputClass,
  judulBagianClass,
  labelClass,
} from "@/components/ui";
import type { ActionResult } from "@/lib/action-result";
import { pasangTahanIsian, tahanIsianBilaGagal } from "@/lib/tahan-isian";

export interface KuotaAwal {
  readonly kuota: number;
  readonly cadangan: number;
}

export interface PeriodeAwal {
  readonly id?: string;
  readonly nama: string;
  readonly tahun: number;
  readonly tanggalAcuan: string;
  readonly usiaMinimal: number;
  readonly kuota: Readonly<Record<string, KuotaAwal>>;
}

export function PeriodeForm({
  dusun,
  awal,
}: {
  dusun: ReadonlyArray<DusunOpsi>;
  awal: PeriodeAwal;
}) {
  const [state, formAction] = useActionState<ActionResult | null, FormData>(
    simpanPeriode,
    null,
  );
  const galat = state && !state.ok ? state.fieldErrors : undefined;
  const sedangMengubah = awal.id !== undefined;

  return (
    <form
      action={formAction}
      ref={pasangTahanIsian}
      {...tahanIsianBilaGagal(state)}
      className="space-y-5"
    >
      {awal.id ? <input type="hidden" name="id" value={awal.id} /> : null}

      {state && !state.ok ? <Alert jenis="error">{state.error}</Alert> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="nama" className={labelClass}>
            Nama periode
          </label>
          <input
            id="nama"
            name="nama"
            defaultValue={awal.nama}
            placeholder="mis. Penyaluran BLT Tahap 1 Tahun 2026"
            maxLength={100}
            required
            className={inputClass}
          />
          <FieldError errors={galat?.["nama"]} />
        </div>

        <div>
          <label htmlFor="tahun" className={labelClass}>
            Tahun
          </label>
          <input
            id="tahun"
            name="tahun"
            type="number"
            defaultValue={awal.tahun}
            min={2000}
            max={2100}
            required
            className={inputClass}
          />
          <FieldError errors={galat?.["tahun"]} />
        </div>

        <div>
          <label htmlFor="tanggalAcuan" className={labelClass}>
            Tanggal acuan perhitungan usia
          </label>
          <input
            id="tanggalAcuan"
            name="tanggalAcuan"
            type="date"
            defaultValue={awal.tanggalAcuan}
            required
            className={inputClass}
          />
          <FieldError errors={galat?.["tanggalAcuan"]} />
        </div>

        <div>
          <label htmlFor="usiaMinimal" className={labelClass}>
            Usia minimal (tahun)
          </label>
          <input
            id="usiaMinimal"
            name="usiaMinimal"
            type="number"
            defaultValue={awal.usiaMinimal}
            min={0}
            max={120}
            required
            className={inputClass}
          />
          <FieldError errors={galat?.["usiaMinimal"]} />
        </div>
      </div>

      <div>
        <h2
          className={`mb-1 border-t border-garis-halus pt-4 ${judulBagianClass}`}
        >
          Kuota penerima per dusun
        </h2>
        <p className="mb-3 max-w-3xl text-sm text-teks-redup">
          Jumlah penerima BLT di tiap dusun pada periode ini. Peringkat teratas
          sebanyak kuota berstatus &ldquo;Sangat Layak&rdquo;, berikutnya
          sebanyak cadangan berstatus &ldquo;Layak&rdquo;, sisanya &ldquo;Tidak
          Layak&rdquo;.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {dusun.map((d) => {
            const kunciKuota = `kuota_${d.id}`;
            const kunciCadangan = `cadangan_${d.id}`;
            return (
              <fieldset
                key={d.id}
                className="min-w-0 rounded-sm border border-garis-halus bg-arsip p-3"
              >
                <legend className="bg-panel px-2 text-sm font-semibold text-teks">
                  {d.nama}
                </legend>
                <div className="grid grid-cols-2 gap-3">
                  <div className="min-w-0">
                    <label
                      htmlFor={kunciKuota}
                      className="mb-1 block text-xs font-semibold text-teks-redup"
                    >
                      Kuota penerima
                    </label>
                    <input
                      id={kunciKuota}
                      name={kunciKuota}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      defaultValue={awal.kuota[d.id]?.kuota ?? 0}
                      className={inputClass}
                    />
                    <FieldError errors={galat?.[kunciKuota]} />
                  </div>
                  <div className="min-w-0">
                    <label
                      htmlFor={kunciCadangan}
                      className="mb-1 block text-xs font-semibold text-teks-redup"
                    >
                      Cadangan
                    </label>
                    <input
                      id={kunciCadangan}
                      name={kunciCadangan}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      defaultValue={awal.kuota[d.id]?.cadangan ?? 0}
                      className={inputClass}
                    />
                    <FieldError errors={galat?.[kunciCadangan]} />
                  </div>
                </div>
              </fieldset>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <SubmitButton>
          {sedangMengubah ? "Simpan perubahan" : "Buat periode"}
        </SubmitButton>
        {sedangMengubah ? (
          <Link href="/admin/periode" className={btnSecondary}>
            Batal
          </Link>
        ) : null}
      </div>
    </form>
  );
}
