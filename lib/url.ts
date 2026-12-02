export function bangunUrl(q: string, dusun: string, hal: number): string {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (dusun) params.set("dusun", dusun);
  if (hal > 1) params.set("hal", String(hal));
  const teks = params.toString();
  return teks ? `/admin/warga?${teks}` : "/admin/warga";
}

export function bangunUrlPublik(
  periode: string | undefined,
  dusun: string | undefined,
  semua = false,
): string {
  const params = new URLSearchParams();
  if (periode) params.set("periode", periode);
  if (dusun) params.set("dusun", dusun);
  if (semua) params.set("semua", "1");
  const teks = params.toString();
  return teks ? `/cek-penerima?${teks}` : "/cek-penerima";
}
