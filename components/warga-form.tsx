"use client";

import Link from "next/link";
import { useActionState } from "react";
import { simpanWarga } from "@/app/actions/warga";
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
import { DusunOpsi, KriteriaOpsi, WargaAwal } from "@/types/warga";

export function WargaForm({
  dusun,
  kriteria,
  awal,
}: {
  dusun: ReadonlyArray<DusunOpsi>;
  kriteria: ReadonlyArray<KriteriaOpsi>;
  awal?: WargaAwal;
}) {
  const [state, formAction] = useActionState<ActionResult | null, FormData>(
    simpanWarga,
    null,
  );
  const galat = state && !state.ok ? state.fieldErrors : undefined;

  return (
    <form
      action={formAction}
      ref={pasangTahanIsian}
      {...tahanIsianBilaGagal(state)}
      className="space-y-6"
    >
      {awal ? <input type="hidden" name="id" value={awal.id} /> : null}

      {state && !state.ok ? <Alert jenis="error">{state.error}</Alert> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="nik" className={labelClass}>
            NIK
          </label>
          <input
            id="nik"
            name="nik"
            inputMode="numeric"
            maxLength={16}
            defaultValue={awal?.nik ?? ""}
            placeholder="16 digit"
            required
            className={inputClass}
          />
          <FieldError errors={galat?.["nik"]} />
        </div>

        <div>
          <label htmlFor="nama" className={labelClass}>
            Nama lengkap
          </label>
          <input
            id="nama"
            name="nama"
            maxLength={100}
            defaultValue={awal?.nama ?? ""}
            required
            className={inputClass}
          />
          <FieldError errors={galat?.["nama"]} />
        </div>

        <div>
          <label htmlFor="dusunId" className={labelClass}>
            Dusun
          </label>
          <select
            id="dusunId"
            name="dusunId"
            defaultValue={awal?.dusunId ?? ""}
            required
            className={inputClass}
          >
            <option value="" disabled>
              Pilih dusun
            </option>
            {dusun.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nama}
              </option>
            ))}
          </select>
          <FieldError errors={galat?.["dusunId"]} />
        </div>

        <div>
          <label htmlFor="tanggalLahir" className={labelClass}>
            Tanggal lahir
          </label>
          <input
            id="tanggalLahir"
            name="tanggalLahir"
            type="date"
            defaultValue={awal?.tanggalLahir ?? ""}
            required
            className={inputClass}
          />
          <FieldError errors={galat?.["tanggalLahir"]} />
        </div>
      </div>

      <div>
        <h2
          className={`mb-1 border-t border-garis-halus pt-4 ${judulBagianClass}`}
        >
          Nilai kriteria
        </h2>
        <p className="mb-3 max-w-3xl text-sm text-teks-redup">
          Isi semua nilai dengan angka lebih besar dari 0 (mis. skala 1–5).
          Warga dengan nilai yang belum lengkap tidak diikutkan dalam
          perhitungan.
        </p>
        {kriteria.length === 0 ? (
          <Alert jenis="peringatan">
            Belum ada kriteria. Tambahkan kriteria terlebih dahulu.
          </Alert>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {kriteria.map((k) => {
              const kunci = `nilai_${k.id}`;
              return (
                <div key={k.id} className="flex flex-col justify-end">
                  <label htmlFor={kunci} className={labelClass}>
                    {k.kode} — {k.nama}{" "}
                    <span className="text-xs font-normal text-teks-redup">
                      ({k.sifat === "BENEFIT" ? "benefit" : "cost"})
                    </span>
                  </label>
                  <input
                    id={kunci}
                    name={kunci}
                    type="number"
                    step="any"
                    min="0"
                    defaultValue={awal?.nilai[k.id] ?? ""}
                    required
                    className={inputClass}
                  />
                  <FieldError errors={galat?.[kunci]} />
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <SubmitButton>
          {awal ? "Simpan perubahan" : "Simpan data warga"}
        </SubmitButton>
        <Link href="/admin/warga" className={btnSecondary}>
          Batal
        </Link>
      </div>
    </form>
  );
}
