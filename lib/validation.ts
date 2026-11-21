import { z } from "zod";
import { parseTanggalIso } from "@/lib/age";

const idSchema = z
  .string()
  .trim()
  .min(1, "ID tidak valid")
  .max(40, "ID tidak valid");

const tanggalSchema = z
  .string()
  .trim()
  .refine(
    (nilai) => parseTanggalIso(nilai) !== null,
    "Tanggal tidak valid (format YYYY-MM-DD)",
  )
  .transform((nilai): Date => {
    const tanggal = parseTanggalIso(nilai);
    if (tanggal === null) throw new Error("Tanggal tidak valid");
    return tanggal;
  });

export const loginSchema = z.object({
  username: z.string().trim().min(3, "Username minimal 3 karakter").max(50),
  password: z.string().min(1, "Password wajib diisi").max(128),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const kriteriaSchema = z.object({
  id: idSchema.optional(),
  kode: z
    .string()
    .trim()
    .min(1, "Kode wajib diisi")
    .max(10, "Kode maksimal 10 karakter")
    .regex(/^[A-Za-z0-9_-]+$/, "Kode hanya boleh huruf, angka, - dan _"),
  nama: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter")
    .max(100, "Nama maksimal 100 karakter"),
  sifat: z.enum(["BENEFIT", "COST"], { message: "Pilih sifat kriteria" }),
  bobot: z.coerce
    .number({ message: "Bobot harus berupa angka" })
    .positive("Bobot harus lebih besar dari 0")
    .max(1000, "Bobot maksimal 1000"),
});
export type KriteriaInput = z.infer<typeof kriteriaSchema>;

export const nilaiKriteriaSchema = z.coerce
  .number({ message: "Nilai harus berupa angka" })
  .positive("Nilai harus lebih besar dari 0")
  .max(1_000_000, "Nilai terlalu besar");

export const wargaSchema = z.object({
  id: idSchema.optional(),
  nik: z
    .string()
    .trim()
    .regex(/^\d{16}$/, "NIK harus 16 digit angka"),
  nama: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter")
    .max(100, "Nama maksimal 100 karakter"),
  dusunId: idSchema,
  tanggalLahir: tanggalSchema,
});
export type WargaInput = z.infer<typeof wargaSchema>;

export const periodeSchema = z.object({
  id: idSchema.optional(),
  nama: z
    .string()
    .trim()
    .min(3, "Nama minimal 3 karakter")
    .max(100, "Nama maksimal 100 karakter"),
  tahun: z.coerce
    .number({ message: "Tahun harus berupa angka" })
    .int()
    .min(2000)
    .max(2100),
  tanggalAcuan: tanggalSchema,
  usiaMinimal: z.coerce
    .number({ message: "Usia minimal harus berupa angka" })
    .int("Usia minimal harus bilangan bulat")
    .min(0)
    .max(120),
});
export type PeriodeInput = z.infer<typeof periodeSchema>;

export const kuotaSchema = z.coerce
  .number({ message: "Kuota harus berupa angka" })
  .int("Kuota harus bilangan bulat")
  .min(0, "Kuota tidak boleh negatif")
  .max(100_000, "Kuota terlalu besar");

export const idOnlySchema = z.object({ id: idSchema });
