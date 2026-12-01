"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { Spinner } from "@/components/icons";
import {
  btnPrimary,
  btnSecondary,
  inputClass,
  labelClass,
} from "@/components/ui";
import { PropsFilterWarga } from "@/types/warga";

/** Pencarian baru dikirim setelah pengguna berhenti mengetik selama jeda ini */
const JEDA_KETIK_MS = 300;

export function FilterWarga({ q, dusunId, daftarDusun }: PropsFilterWarga) {
  const router = useRouter();
  const [memuat, mulaiTransisi] = useTransition();
  const [teks, setTeks] = useState<string>(q);
  const [dusun, setDusun] = useState<string>(dusunId);
  const pewaktu = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  // Filter yang terakhir diminta; bisa lebih baru daripada props selama hasilnya
  // belum sampai, jadi pembanding tidak boleh memakai props
  const diminta = useRef({ q, dusun: dusunId });

  function batalkanPewaktu(): void {
    if (pewaktu.current !== null) {
      clearTimeout(pewaktu.current);
      pewaktu.current = null;
    }
  }

  function terapkan(teksBaru: string, dusunBaru: string): void {
    batalkanPewaktu();
    const bersih = teksBaru.trim();
    if (bersih === diminta.current.q && dusunBaru === diminta.current.dusun) {
      return;
    }
    diminta.current = { q: bersih, dusun: dusunBaru };
    const params = new URLSearchParams();
    if (bersih) params.set("q", bersih);
    if (dusunBaru) params.set("dusun", dusunBaru);
    const kueri = params.toString();
    mulaiTransisi(() => {
      router.replace(kueri ? `/admin/warga?${kueri}` : "/admin/warga", {
        scroll: false,
      });
    });
  }

  function saatKetik(nilai: string): void {
    setTeks(nilai);
    batalkanPewaktu();
    pewaktu.current = setTimeout(() => terapkan(nilai, dusun), JEDA_KETIK_MS);
  }

  function saatPilihDusun(nilai: string): void {
    setDusun(nilai);
    terapkan(teks, nilai);
  }

  function saatKirim(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    terapkan(teks, dusun);
  }

  function setelUlang(): void {
    setTeks("");
    setDusun("");
    terapkan("", "");
  }

  // Samakan isian dengan URL (mis. tombol kembali), tetapi hanya saat tidak ada
  // pencarian yang berjalan dan tanpa menimpa teks yang sedang diketik
  useEffect(() => {
    if (memuat) return;
    diminta.current = { q, dusun: dusunId };
    if (
      pewaktu.current === null &&
      document.activeElement !== inputRef.current
    ) {
      setTeks(q);
    }
    setDusun(dusunId);
  }, [q, dusunId, memuat]);

  useEffect(() => batalkanPewaktu, []);

  const adaFilter = teks.trim() !== "" || dusun !== "";

  return (
    <form
      action="/admin/warga"
      method="get"
      role="search"
      onSubmit={saatKirim}
      className="flex flex-wrap items-end gap-3"
    >
      <div className="min-w-48 flex-1">
        <label htmlFor="q" className={labelClass}>
          Cari nama / NIK
        </label>
        <div className="relative">
          <input
            ref={inputRef}
            id="q"
            name="q"
            type="search"
            value={teks}
            maxLength={100}
            autoComplete="off"
            onChange={(e) => saatKetik(e.target.value)}
            className={`${inputClass} pr-10`}
          />
          {memuat ? (
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-karat">
              <Spinner className="h-4 w-4" />
            </span>
          ) : null}
        </div>
      </div>
      <div>
        <label htmlFor="dusun" className={labelClass}>
          Dusun
        </label>
        <select
          id="dusun"
          name="dusun"
          value={dusun}
          onChange={(e) => saatPilihDusun(e.target.value)}
          className={inputClass}
        >
          <option value="">Semua dusun</option>
          {daftarDusun.map((d) => (
            <option key={d.id} value={d.id}>
              {d.nama}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        className={`${btnPrimary} inline-flex items-center gap-2`}
      >
        {memuat ? <Spinner className="h-4 w-4" /> : null}
        Terapkan
      </button>
      {adaFilter ? (
        <button type="button" onClick={setelUlang} className={btnSecondary}>
          Atur ulang
        </button>
      ) : null}
    </form>
  );
}
