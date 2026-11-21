import Link, { useLinkStatus } from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { ConfirmButton } from "@/components/confirm-button";
import { Icon, Spinner } from "@/components/icons";
import { ItemMenu } from "@/types/admin";

const MENU_UTAMA: ReadonlyArray<ItemMenu> = [
  { href: "/admin", label: "Dashboard", ikon: "dashboard" },
  { href: "/admin/periode", label: "Periode & Kuota", ikon: "periode" },
  { href: "/admin/kriteria", label: "Kriteria", ikon: "kriteria" },
  { href: "/admin/warga", label: "Data Warga", ikon: "warga" },
];

const MENU_PUBLIK: ReadonlyArray<ItemMenu> = [
  { href: "/cek-penerima", label: "Halaman publik", ikon: "publik" },
  { href: "/", label: "Beranda", ikon: "beranda" },
];

function IndikatorMuat() {
  const { pending } = useLinkStatus();
  return pending ? <Spinner className="h-4 w-4 text-emerald-200" /> : null;
}

function aktifKah(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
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
    <Link
      href={item.href}
      onClick={saatPilih}
      aria-current={aktif ? "page" : undefined}
      className={`group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-jagung ${
        aktif
          ? "bg-white/10 text-white"
          : "text-emerald-100 hover:bg-white/5 hover:text-white"
      }`}
    >
      {aktif ? (
        <span
          aria-hidden="true"
          className="absolute inset-y-1.5 left-0 w-1 rounded-full bg-jagung"
        />
      ) : null}
      <Icon nama={item.ikon} className="h-5 w-5 opacity-90" />
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      <IndikatorMuat />
    </Link>
  );
}

export function IsiSidebar({
  nama,
  pathname,
  saatPilih,
}: {
  nama: string;
  pathname: string;
  saatPilih: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-4 pt-5">
        <p className="text-lg font-bold leading-tight text-white">SPK BLT</p>
        <p className="text-sm text-emerald-200">Desa Banuroja</p>
      </div>

      <nav
        aria-label="Menu admin"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-2"
      >
        {MENU_UTAMA.map((item) => (
          <ItemNav
            key={item.href}
            item={item}
            aktif={aktifKah(pathname, item.href)}
            saatPilih={saatPilih}
          />
        ))}

        <div className="my-3 border-t border-white/10" />

        {MENU_PUBLIK.map((item) => (
          <ItemNav
            key={item.href}
            item={item}
            aktif={false}
            saatPilih={saatPilih}
          />
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <p className="mb-2 truncate text-sm text-emerald-100" title={nama}>
          {nama}
        </p>
        <form action={logoutAction}>
          <ConfirmButton
            teksProses="Keluar..."
            className="inline-flex w-full items-center justify-center rounded-md border border-white/20 px-3 py-2 text-sm font-medium text-white hover:bg-white/10"
          >
            <Icon nama="keluar" className="mr-2 h-4 w-4" />
            Keluar
          </ConfirmButton>
        </form>
      </div>
    </div>
  );
}
