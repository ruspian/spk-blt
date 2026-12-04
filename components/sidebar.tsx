import Link, { useLinkStatus } from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { ConfirmButton } from "@/components/confirm-button";
import { Icon, Spinner } from "@/components/icons";
import type { ItemMenu, StatusPeriodeAktif } from "@/types/admin";
import { RxDashboard } from "react-icons/rx";
import {
  RiFileList2Line,
  RiCalendarTodoLine,
  RiUserLine,
  RiHome3Line,
} from "react-icons/ri";
import { PiRanking, PiGlobeSimple } from "react-icons/pi";

const MENU_UTAMA: ReadonlyArray<ItemMenu> = [
  {
    kode: <RxDashboard className="text-lg" />,
    href: "/admin",
    label: "Dashboard",
  },
  {
    kode: <RiCalendarTodoLine className="text-xl" />,
    href: "/admin/periode",
    label: "Periode & Kuota",
  },
  {
    kode: <RiFileList2Line className="text-xl" />,
    href: "/admin/kriteria",
    label: "Kriteria & Bobot",
  },
  {
    kode: <RiUserLine className="text-xl" />,
    href: "/admin/warga",
    label: "Data Warga",
  },
  {
    kode: <PiRanking className="text-xl" />,
    href: "/admin#peringkat",
    label: "Hasil",
  },
];

const MENU_PUBLIK: ReadonlyArray<ItemMenu> = [
  {
    kode: <PiGlobeSimple className="text-xl" />,
    href: "/cek-penerima",
    label: "Publik",
  },
  {
    kode: <RiHome3Line className="text-xl" />,
    href: "/",
    label: "Beranda",
  },
];

function IndikatorMuat() {
  const { pending } = useLinkStatus();
  return pending ? <Spinner className="h-4 w-4" /> : null;
}

function aktifKah(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  if (href === "/admin#peringkat")
    return pathname.startsWith("/admin/laporan/");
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
          {/* <Icon nama={item.ikon} className="h-4 w-4" /> */}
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
  periodeAktif?: StatusPeriodeAktif | null;
}) {
  return (
    <div className="flex h-full flex-col overflow-y-auto overscroll-contain bg-panel font-ui text-teks">
      <div className="border-b-2 border-garis py-4 pl-4 pr-16 lg:pr-4">
        <p className="font-judul text-2xl font-bold leading-[1.15]">SPK BLT</p>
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
