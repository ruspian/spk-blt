import type { ZodError } from "zod";

export type FieldErrors = Readonly<Record<string, ReadonlyArray<string>>>;

// Versi yang bisa diisi bertahap saat memvalidasi form.
export type FieldErrorsDraft = Record<string, string[]>;

export type ActionResult =
  | { readonly ok: true; readonly message: string }
  | { readonly ok: false; readonly error: string; readonly fieldErrors?: FieldErrors };

export function sukses(message: string): ActionResult {
  return { ok: true, message };
}

export function gagal(error: string, fieldErrors?: FieldErrors): ActionResult {
  return fieldErrors ? { ok: false, error, fieldErrors } : { ok: false, error };
}

export function daftarPesanZod(error: ZodError): string[] {
  return error.issues.map((issue) => issue.message);
}

// Menambahkan semua isu Zod ke `galat`, dikelompokkan per nama field.
export function tambahGalatZod(galat: FieldErrorsDraft, error: ZodError): void {
  for (const issue of error.issues) {
    const kunci = issue.path.length > 0 ? issue.path.join(".") : "_form";
    (galat[kunci] ??= []).push(issue.message);
  }
}

export function gagalValidasi(galat: FieldErrors): ActionResult {
  return gagal(
    "Data yang dimasukkan belum valid. Periksa kembali isian Anda.",
    galat,
  );
}

export function dariZod(error: ZodError): ActionResult {
  const galat: FieldErrorsDraft = {};
  tambahGalatZod(galat, error);
  return gagalValidasi(galat);
}
