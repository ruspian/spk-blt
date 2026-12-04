import { memo, type CSSProperties, type ReactNode } from "react";
import { ILUSTRASI } from "@/components/landing/data-ilustrasi";
import gaya from "@/components/landing/adegan-stempel.module.css";
import {
  BERKAS_DIPROSES,
  posisiTumpukan,
} from "@/components/landing/jadwal-stempel";
import { StatusKelayakan } from "@/types/wp";

type GayaVariabel = CSSProperties & Record<`--${string}`, number>;

interface Ukuran {
  x: number;
  y: number;
  z: number;
  p: number;
  l: number;
  t: number;
}

function Balok({
  x,
  y,
  z,
  p,
  l,
  t,
  bahan,
  children,
}: Ukuran & { bahan: string | undefined; children?: ReactNode }) {
  const ukuran: GayaVariabel = {
    "--bx": x,
    "--by": y,
    "--bz": z,
    "--p": p,
    "--l": l,
    "--t": t,
  };
  return (
    <div className={`${gaya.balok} ${bahan ?? ""}`} style={ukuran}>
      <div className={gaya.sisiKiri} />
      <div className={gaya.sisiDepan} />
      <div className={gaya.sisiAtas}>{children}</div>
    </div>
  );
}

function Tanda({ x, y, children }: { x: number; y: number; children: string }) {
  const posisi: GayaVariabel = { "--x": x, "--y": y };
  return (
    <span className={gaya.tanda} style={posisi}>
      {children}
    </span>
  );
}

const CAP: Readonly<
  Record<StatusKelayakan, { teks: string; kelas: string | undefined }>
> = {
  SANGAT_LAYAK: { teks: "SANGAT\nLAYAK", kelas: gaya.capSangatLayak },
  LAYAK: { teks: "LAYAK", kelas: gaya.capLayak },
  TIDAK_LAYAK: { teks: "TIDAK\nLAYAK", kelas: gaya.capTidakLayak },
};

export const AdeganStempel = memo(function AdeganStempel() {
  const labelLampu = ["U", ...ILUSTRASI.kriteria.map((k) => k.kode)];

  return (
    <div className={gaya.panggung} aria-hidden="true">
      <div className={gaya.bingkai}>
        <div className={gaya.meja}>
          <div className={gaya.badanMeja} data-meja="">
            <Balok x={0} y={0} z={-5} p={100} l={58} t={5} bahan={gaya.kayu} />
            <div className={gaya.permukaan} />
            <div className={gaya.sabuk} data-sabuk="" />
            <div className={gaya.landasan} />

            <Tanda x={4} y={53}>
              BERKAS
            </Tanda>
            <Tanda x={73} y={53}>
              HASIL
            </Tanda>

            <Balok x={5} y={4} z={0} p={30} l={12} t={5} bahan={gaya.konsol}>
              <div className={gaya.deretLampu}>
                {labelLampu.map((label) => (
                  <span key={label} className={gaya.butirLampu}>
                    <span className={gaya.lampu} data-lampu="" />
                    {label}
                  </span>
                ))}
              </div>
            </Balok>

            <Balok x={40} y={3} z={0} p={20} l={15} t={3} bahan={gaya.besi} />
            <Balok x={43} y={5} z={3} p={14} l={10} t={34} bahan={gaya.besi} />
            <Balok x={44} y={5} z={37} p={12} l={35} t={6} bahan={gaya.besi} />

            <div className={gaya.kepala} data-kepala="">
              <Balok
                x={39}
                y={29}
                z={0}
                p={22}
                l={14}
                t={4}
                bahan={gaya.karet}
              />
              <Balok
                x={44}
                y={31}
                z={4}
                p={12}
                l={10}
                t={5}
                bahan={gaya.kayu}
              />
              <Balok
                x={48.5}
                y={34.5}
                z={9}
                p={3}
                l={3}
                t={29}
                bahan={gaya.logam}
              />
              <Balok
                x={45}
                y={32}
                z={38}
                p={10}
                l={8}
                t={3.5}
                bahan={gaya.kayu}
              />
            </div>

            {BERKAS_DIPROSES.map((berkas, urutan) => {
              const awal = posisiTumpukan(urutan);
              const posisi: GayaVariabel = {
                "--x": awal.x,
                "--y": awal.y,
                "--z": awal.z,
                "--s": awal.s,
              };
              const cap = berkas.hasil
                ? CAP[berkas.hasil.status as StatusKelayakan]
                : { teks: "DISISIHKAN", kelas: gaya.capDisisihkan };
              return (
                <div
                  key={berkas.warga}
                  className={gaya.kertas}
                  style={posisi}
                  data-kertas={berkas.warga}
                >
                  <div className={gaya.lembar}>
                    <span className={gaya.judulBerkas}>{berkas.warga}</span>
                    <span className={gaya.barisIsi} />
                    <span
                      className={`${gaya.cap} ${cap.kelas ?? ""}`}
                      data-cap={berkas.warga}
                    >
                      {cap.teks}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
});
