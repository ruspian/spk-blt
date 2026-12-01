"use client";

import Link from "next/link";
import { useActionState } from "react";
import { simpanKriteria } from "@/app/actions/kriteria";
import { SubmitButton } from "@/components/submit-button";
import {
  Alert,
  btnSecondary,
  FieldError,
  inputClass,
  labelClass,
} from "@/components/ui";
import type { ActionResult } from "@/lib/action-result";
import { pasangTahanIsian, tahanIsianBilaGagal } from "@/lib/tahan-isian";
import { KriteriaAwal } from "@/types/kriteria";

export function KriteriaForm({ awal }: { awal?: KriteriaAwal }) {
  const [state, formAction] = useActionState<ActionResult | null, FormData>(
    simpanKriteria,
    null,
  );
  const galat = state && !state.ok ? state.fieldErrors : undefined;

  return (
    <form
      action={formAction}
      ref={pasangTahanIsian}
      {...tahanIsianBilaGagal(state)}
      className="space-y-4"
    >
      {awal ? <input type="hidden" name="id" value={awal.id} /> : null}

      {state && !state.ok ? <Alert jenis="error">{state.error}</Alert> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="kode" className={labelClass}>
            Kode
          </label>
          <input
            id="kode"
            name="kode"
            defaultValue={awal?.kode ?? ""}
            placeholder="mis. C6"
            maxLength={10}
            required
            className={inputClass}
          />
          <FieldError errors={galat?.["kode"]} />
        </div>

        <div>
          <label htmlFor="nama" className={labelClass}>
            Nama kriteria
          </label>
          <input
            id="nama"
            name="nama"
            defaultValue={awal?.nama ?? ""}
            placeholder="mis. Penghasilan"
            maxLength={100}
            required
            className={inputClass}
          />
          <FieldError errors={galat?.["nama"]} />
        </div>

        <div>
          <label htmlFor="sifat" className={labelClass}>
            Sifat
          </label>
          <select
            id="sifat"
            name="sifat"
            defaultValue={awal?.sifat ?? "BENEFIT"}
            className={inputClass}
          >
            <option value="BENEFIT">Benefit</option>
            <option value="COST">Cost</option>
          </select>
          <FieldError errors={galat?.["sifat"]} />
        </div>

        <div>
          <label htmlFor="bobot" className={labelClass}>
            Bobot preferensi awal
          </label>
          <input
            id="bobot"
            name="bobot"
            type="number"
            step="any"
            min="0"
            defaultValue={awal?.bobot ?? ""}
            placeholder="mis. 5"
            required
            className={inputClass}
          />
          <p className="mt-1 text-xs text-teks-redup">
            Bobot bebas (mis. skala 1–5). Sistem menormalisasi otomatis sehingga
            total bobot = 1.
          </p>
          <FieldError errors={galat?.["bobot"]} />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <SubmitButton>
          {awal ? "Simpan perubahan" : "Tambah kriteria"}
        </SubmitButton>
        {awal ? (
          <Link href="/admin/kriteria" className={btnSecondary}>
            Batal
          </Link>
        ) : null}
      </div>
    </form>
  );
}
