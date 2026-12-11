"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createScope } from "animejs/scope";
import type { Timeline } from "animejs/timeline";
import { AdeganStempel } from "@/components/landing/adegan-stempel";
import {
  bacaPosisi,
  BERKAS_DIPROSES,
  DURASI_TOTAL,
  JADWAL,
  NAMA_TAHAP,
  posisiSama,
  TAHAP_CAP,
  waktuAkhirTahap,
} from "@/components/landing/jadwal-stempel";
import { buatLinimasa } from "@/components/landing/linimasa-stempel";
import { PanelValidasi } from "@/components/landing/panel-validasi";
import { PosisiLinimasa } from "@/types/landing";
import {
  RiPlayCircleLine,
  RiReplay15Line,
  RiPauseCircleLine,
} from "react-icons/ri";

const kelasKontrol =
  "inline-flex min-h-11 items-center justify-center rounded-sm border text-sm font-semibold transition-colors motion-reduce:transition-none";

const kelasAktif = "border-garis bg-garis text-panel";
const kelasBiasa = "border-garis-halus bg-panel text-teks hover:border-garis";

export function MesinStempel() {
  const [posisi, setPosisi] = useState<PosisiLinimasa>(() => bacaPosisi(0));
  const [memutar, setMemutar] = useState(false);
  const [terlihat, setTerlihat] = useState(false);
  const [kurangiGerak, setKurangiGerak] = useState(false);
  const [sudahTamat, setSudahTamat] = useState(false);

  const panelRef = useRef<HTMLElement | null>(null);
  const adeganRef = useRef<HTMLDivElement | null>(null);
  const linimasaRef = useRef<Timeline | null>(null);
  const sudahMulai = useRef(false);
  const hentiDiRef = useRef<number | null>(null);

  const bacaWaktu = useCallback((waktu: number): void => {
    setPosisi((lama) => {
      const baru = bacaPosisi(waktu);
      return posisiSama(lama, baru) ? lama : baru;
    });
  }, []);

  const lompat = useCallback(
    (waktu: number): void => {
      linimasaRef.current?.pause().seek(waktu, true);
      bacaWaktu(waktu);
      setSudahTamat(waktu >= DURASI_TOTAL);
    },
    [bacaWaktu],
  );

  useEffect(() => {
    const akar = adeganRef.current;
    if (!akar) return;
    const lingkup = createScope({ root: akar }).add(() => {
      linimasaRef.current = buatLinimasa(akar, {
        onUpdate: (waktu) => {
          const henti = hentiDiRef.current;
          if (henti !== null && waktu >= henti) {
            hentiDiRef.current = null;
            linimasaRef.current?.pause().seek(henti, true);
            bacaWaktu(henti);
            setMemutar(false);
            return;
          }
          bacaWaktu(waktu);
        },
        onComplete: () => {
          setMemutar(false);
          setSudahTamat(true);
        },
      });
    });
    return () => {
      lingkup.revert();
      linimasaRef.current = null;
    };
  }, [bacaWaktu]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    function terapkan(): void {
      setKurangiGerak(media.matches);
      if (media.matches) {
        sudahMulai.current = true;
        hentiDiRef.current = null;
        setMemutar(false);
        lompat(waktuAkhirTahap(0, TAHAP_CAP));
      }
    }
    terapkan();
    media.addEventListener("change", terapkan);
    return () => media.removeEventListener("change", terapkan);
  }, [lompat]);

  useEffect(() => {
    const adegan = adeganRef.current;
    if (!adegan) return;
    const pengamat = new IntersectionObserver(
      ([entri]) => {
        if (entri?.isIntersecting && !sudahMulai.current) {
          sudahMulai.current = true;
          setMemutar(true);
        }
      },
      { threshold: 0.4 },
    );
    pengamat.observe(adegan);
    return () => pengamat.disconnect();
  }, []);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const pengamat = new IntersectionObserver(([entri]) => {
      setTerlihat(entri?.isIntersecting ?? false);
    });
    pengamat.observe(panel);
    return () => pengamat.disconnect();
  }, []);

  useEffect(() => {
    const linimasa = linimasaRef.current;
    if (!linimasa) return;
    if (memutar && terlihat) linimasa.play();
    else linimasa.pause();
  }, [memutar, terlihat]);

  function putarAtauJeda(): void {
    sudahMulai.current = true;
    hentiDiRef.current = null;
    if (memutar) {
      setMemutar(false);
      return;
    }
    if (sudahTamat) lompat(0);
    setMemutar(true);
  }

  function pilihBerkas(indeks: number): void {
    const jadwal = JADWAL[indeks];
    if (!jadwal) return;
    sudahMulai.current = true;
    const akhirCap = waktuAkhirTahap(indeks, TAHAP_CAP);
    if (kurangiGerak) {
      lompat(akhirCap);
      return;
    }
    lompat(jadwal.mulaiTahap[0]);
    hentiDiRef.current = akhirCap;
    setMemutar(true);
    if (terlihat) linimasaRef.current?.play();
  }

  function pilihTahap(tahap: number): void {
    sudahMulai.current = true;
    hentiDiRef.current = null;
    setMemutar(false);
    lompat(waktuAkhirTahap(posisi.indeksBerkas, tahap));
  }

  const berkas =
    BERKAS_DIPROSES[posisi.indeksBerkas] ?? BERKAS_DIPROSES[0] ?? null;
  if (!berkas) return null;

  const labelPutar = memutar ? (
    <p className="flex gap-1 items-center">
      <RiPauseCircleLine className="text-2xl" />
      <span>Jeda</span>
    </p>
  ) : sudahTamat ? (
    <p className="flex gap-1 items-center">
      <RiReplay15Line className="text-2xl" />
      <span>Ulang</span>
    </p>
  ) : (
    <p className="flex gap-1 items-center">
      <RiPlayCircleLine className="text-2xl" />
      <span>Putar</span>
    </p>
  );

  return (
    <section
      ref={panelRef}
      aria-labelledby="judul-mesin"
      className="min-w-0 rounded-sm border-2 border-garis bg-panel"
    >
      <div className="border-b-2 border-garis bg-garis px-4 py-3 text-panel">
        <h2
          id="judul-mesin"
          className="font-piksel text-2xl font-bold leading-none sm:text-3xl"
        >
          Ilustrasi
        </h2>
        <p className="mt-1.5 text-xs">Proses perangkingan data warga</p>
      </div>

      <div ref={adeganRef}>
        <AdeganStempel />
      </div>

      <div className="border-y border-garis bg-strip px-4 py-3">
        <div
          className="grid grid-cols-4 gap-1.5"
          role="group"
          aria-label="Pilih berkas contoh"
        >
          {BERKAS_DIPROSES.map((b, i) => (
            <button
              key={b.warga}
              type="button"
              onClick={() => pilihBerkas(i)}
              aria-pressed={i === posisi.indeksBerkas}
              className={`${kelasKontrol} ${
                i === posisi.indeksBerkas ? kelasAktif : kelasBiasa
              }`}
            >
              {b.warga}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <ol className="flex flex-1 gap-1.5" aria-label="Pilih tahap">
            {NAMA_TAHAP.map((nama, i) => (
              <li key={nama} className="flex-1">
                <button
                  type="button"
                  onClick={() => pilihTahap(i)}
                  aria-current={i === posisi.tahap ? "step" : undefined}
                  aria-label={`Tahap ${i + 1}: ${nama}`}
                  title={nama}
                  className={`${kelasKontrol} w-full font-angka ${
                    i === posisi.tahap ? kelasAktif : kelasBiasa
                  }`}
                >
                  {i + 1}
                </button>
              </li>
            ))}
          </ol>
          {kurangiGerak ? null : (
            <button
              type="button"
              onClick={putarAtauJeda}
              className={`${kelasKontrol} w-full border-garis bg-panel px-4 hover:bg-arsip sm:w-32`}
            >
              {labelPutar}
            </button>
          )}
        </div>
      </div>

      <div aria-live={memutar ? "off" : "polite"}>
        <PanelValidasi berkas={berkas} posisi={posisi} />
      </div>

      <p className="border-t border-garis-halus px-4 py-3 text-xs text-teks-redup">
        Skor dan status contoh dihitung dengan rumus yang sama dengan sistem.
        Kriteria dan bobot ditetapkan desa. Usia minimum dan kuota bisa berbeda
        tiap periode.
      </p>
    </section>
  );
}
