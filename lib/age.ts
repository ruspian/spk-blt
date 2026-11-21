export function hitungUsia(tanggalLahir: Date, tanggalAcuan: Date): number {
  let usia = tanggalAcuan.getUTCFullYear() - tanggalLahir.getUTCFullYear();

  const bulanAcuan = tanggalAcuan.getUTCMonth();
  const bulanLahir = tanggalLahir.getUTCMonth();
  const belumUlangTahun =
    bulanAcuan < bulanLahir ||
    (bulanAcuan === bulanLahir &&
      tanggalAcuan.getUTCDate() < tanggalLahir.getUTCDate());

  if (belumUlangTahun) usia -= 1;
  return usia;
}

export function memenuhiSyaratUsia(
  tanggalLahir: Date,
  tanggalAcuan: Date,
  usiaMinimal: number,
): boolean {
  return hitungUsia(tanggalLahir, tanggalAcuan) >= usiaMinimal;
}

export function parseTanggalIso(nilai: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nilai)) return null;
  const tanggal = new Date(`${nilai}T00:00:00.000Z`);
  if (Number.isNaN(tanggal.getTime())) return null;
  if (tanggal.toISOString().slice(0, 10) !== nilai) return null;
  return tanggal;
}

export function formatTanggalIso(tanggal: Date): string {
  return tanggal.toISOString().slice(0, 10);
}

export function formatTanggalIndonesia(tanggal: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(tanggal);
}
