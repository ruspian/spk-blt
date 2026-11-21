export function teks(formData: FormData, kunci: string): string {
  const nilai = formData.get(kunci);
  return typeof nilai === "string" ? nilai : "";
}

export function teksOpsional(
  formData: FormData,
  kunci: string,
): string | undefined {
  const nilai = teks(formData, kunci).trim();
  return nilai === "" ? undefined : nilai;
}
