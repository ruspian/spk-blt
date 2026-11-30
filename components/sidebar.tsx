import Link, { useLinkStatus } from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { ConfirmButton } from "@/components/confirm-button";
import { Icon, Spinner } from "@/components/icons";
import type { ItemMenu, StatusPeriodeAktif } from "@/types/admin";

// Sidebar bergaya "lembar indeks arsip": tiap menu punya kode di kolom kiri.
const MENU_UTAMA: ReadonlyArray<ItemMenu> = [
  { kode: "01", href: "/admin", label: "Ringkasan", ikon: "dashboard" },
  { kode: "02", href: "/admin/periode", label: "Periode & Kuota", ikon: "periode" },
  { kode: "03", href: "/admin/kriteria", label: "Kriteria & Bobot", ikon: "kriteria" },
  { kode: "04", href: "/admin/warga", label: "Data Warga", ikon: "warga" },
  { kode: "05", href: "/admin#peringkat", label: "Hasil Perankingan", ikon: "daftar" },
];

const MENU_PUBLIK: ReadonlyArray<ItemMenu> = [
  { kode: "P1", href: "/cek-penerima", label: "Rute publik warga", ikon: "publik" },
  { kode: "P2", href: "/", label: "Beranda", ikon: "beranda" },
];

function IndikatorMuat() {
  const { pending } = useLinkStatus();
  return pending ? <Spinner className="h-4 w-4" /> : null;
}

function aktifKah(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  // Menu "Hasil Perankingan" menunjuk bagian di dashboard; penanda aktifnya
  // dipakai halaman laporan perankingan.
  if (href === "/admin#peringkat") return pathname.startsWith("/admin/laporan/");
  return pathname === href || pathname.startsWith(`${href}/`);
}

function ItemNav({
  item,
  aktif,
  saatPilih,
}: {
  item: ItemMenu;
  aktif: boolean;
  saatPilih: () => void;
}) {
  return (
    <li className="border-b border-garis-halus">
      <Link
        href={item.href}
        onClick={saatPilih}
        aria-current={aktif ? "page" : undefined}
        className={`group flex min-h-12 items-stretch text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-4 motion-reduce:transition-none ${
          aktif
            ? "bg-karat text-panel focus-visible:outline-panel"
            : "text-teks hover:bg-strip focus-visible:outline-garis"
        }`}
      >
        <span
          aria-hidden="true"
          className={`flex w-12 shrink-0 items-center justify-center border-r font-angka text-xs transition-colors duration-200 motion-reduce:transition-none ${
            aktif
              ? "border-garis bg-garis text-panel"
              : "border-garis-halus text-teks-redup group-hover:border-garis group-hover:text-teks"
          }`}
        >
          {item.kode}
        </span>
        <span className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0">
          <Icon nama={item.ikon} className="h-4 w-4" />
          <span className="min-w-0 flex-1 leading-snug">{item.label}</span>
          <IndikatorMuat />
        </span>
      </Link>
    </li>
  );
}

function RingkasanPeriode({
  periode,
  saatPilih,
}: {
  periode: StatusPeriodeAktif | null;
  saatPilih: () => void;
}) {
  return (
    <div className="border-y border-garis bg-strip px-4 py-3">
      <p className="text-xs text-teks-redup">Periode aktif</p>
      {periode ? (
        <>
          <p
            className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug text-teks"
            title={periode.nama}
          >
            {periode.nama}
          </p>
          <p
            className={`mt-2 inline-block border px-2 py-0.5 text-xs font-semibold ${
              periode.dipublikasikan
                ? "border-pinus bg-pinus text-panel"
                : "border-garis bg-panel text-teks"
            }`}
          >
            {periode.dipublikasikan ? "Dipublikasikan" : "Draft"}
          </p>
        </>
      ) : (
        <Link
          href="/admin/periode"
          onClick={saatPilih}
          className="mt-0.5 inline-flex min-h-11 items-center text-sm font-semibold text-teks underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-garis"
        >
          Belum ada. Atur periode
        </Link>
      )}
    </div>
  );
}

export function IsiSidebar({
  nama,
  pathname,
  saatPilih,
  periodeAktif,
}: {
  nama: string;
  pathname: string;
  saatPilih: () => void;
  /** undefined = status tidak ditampilkan; null = belum ada periode aktif */
  periodeAktif?: StatusPeriodeAktif | null;
}) {
  return (
    // Seluruh isi bisa digulir agar tombol Keluar tetap terjangkau di layar pendek
    <div className="flex h-full flex-col overflow-y-auto overscroll-contain bg-panel font-ui text-teks">
      <div className="border-b-2 border-garis py-4 pl-4 pr-16 lg:pr-4">
        <p className="font-judul text-2xl font-bold leading-[1.15]">SPK-BLT</p>
        <p className="mt-1 text-sm text-teks-redup">Desa Banuroja</p>
      </div>

      <nav aria-label="Menu admin">
        <ul>
          {MENU_UTAMA.map((item) => (
            <ItemNav
              key={item.href}
              item={item}
              aktif={aktifKah(pathname, item.href)}
              saatPilih={saatPilih}
            />
          ))}
        </ul>
        <ul className="mt-4 border-t border-garis">
          {MENU_PUBLIK.map((item) => (
            <ItemNav
              key={item.href}
              item={item}
              aktif={false}
              saatPilih={saatPilih}
            />
          ))}
        </ul>
      </nav>

      <div className="mt-auto pt-6">
        {periodeAktif !== undefined ? (
          <RingkasanPeriode periode={periodeAktif} saatPilih={saatPilih} />
        ) : null}
        <div className="px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          <p className="mb-2 truncate text-sm text-teks-redup" title={nama}>
            {nama}
          </p>
          <form action={logoutAction}>
            <ConfirmButton
              teksProses="Keluar..."
              className="inline-flex min-h-11 w-full items-center justify-center border border-garis bg-panel px-3 text-sm font-semibold text-teks transition-colors duration-200 hover:bg-garis hover:text-panel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-garis motion-reduce:transition-none"
            >
              <Icon nama="keluar" className="h-4 w-4" />
              Keluar
            </ConfirmButton>
          </form>
        </div>
      </div>
    </div>
  );
}
