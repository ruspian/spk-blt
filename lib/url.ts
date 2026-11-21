export function bangunUrl(q: string, dusun: string, hal: number): string {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (dusun) params.set("dusun", dusun);
  if (hal > 1) params.set("hal", String(hal));
  const teks = params.toString();
  return teks ? `/admin/warga?${teks}` : "/admin/warga";
}
