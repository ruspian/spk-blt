import type { ZodError } from "zod";

export type FieldErrors = Readonly<Record<string, ReadonlyArray<string>>>;

export type ActionResult =
  | { readonly ok: true; readonly message: string }
  | { readonly ok: false; readonly error: string; readonly fieldErrors?: FieldErrors };

export function sukses(message: string): ActionResult {
  return { ok: true, message };
}

export function gagal(error: string, fieldErrors?: FieldErrors): ActionResult {
  return fieldErrors ? { ok: false, error, fieldErrors } : { ok: false, error };
}

export function dariZod(error: ZodError): ActionResult {
  const fieldErrors: Record<string, ReadonlyArray<string>> = {};
  for (const issue of error.issues) {
    const kunci = issue.path.length > 0 ? issue.path.join(".") : "_form";
    fieldErrors[kunci] = [...(fieldErrors[kunci] ?? []), issue.message];
  }
  return gagal("Data yang dimasukkan belum valid. Periksa kembali isian Anda.", fieldErrors);
}
