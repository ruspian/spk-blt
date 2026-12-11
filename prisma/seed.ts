import { PrismaClient, Sifat } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

interface KriteriaSeed {
  kode: string;
  nama: string;
  sifat: Sifat;
  bobot: number;
}

const KRITERIA_AWAL: ReadonlyArray<KriteriaSeed> = [
  { kode: "C1", nama: "Penghasilan", sifat: Sifat.COST, bobot: 5 },
  { kode: "C2", nama: "Jumlah Tanggungan", sifat: Sifat.BENEFIT, bobot: 4 },
  { kode: "C3", nama: "Kondisi Rumah", sifat: Sifat.BENEFIT, bobot: 3 },
  { kode: "C4", nama: "Status Kesehatan", sifat: Sifat.BENEFIT, bobot: 3 },
  { kode: "C5", nama: "Kepemilikan Aset", sifat: Sifat.COST, bobot: 3 },
];

const NAMA_DUSUN: ReadonlyArray<string> = [
  "Dusun I",
  "Dusun II",
  "Dusun III",
  "Dusun IV",
];

function wajibEnv(nama: string): string {
  const nilai = process.env[nama];
  if (!nilai || nilai.trim() === "") {
    throw new Error(`Variabel lingkungan ${nama} belum diisi di file .env`);
  }
  return nilai;
}

async function seedAdmin(): Promise<void> {
  const username = wajibEnv("ADMIN_USERNAME");
  const password = wajibEnv("ADMIN_PASSWORD");
  const nama = process.env.ADMIN_NAMA?.trim() || "Administrator";

  if (password.length < 10) {
    throw new Error("ADMIN_PASSWORD minimal 10 karakter.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.admin.upsert({
    where: { singleton: true },
    update: {
      username,
      passwordHash,
      nama,
      gagalLogin: 0,
      terkunciSampai: null,
    },
    create: { singleton: true, username, passwordHash, nama },
  });
  console.log(`Admin tunggal siap: ${username}`);
}

async function seedDusun(): Promise<void> {
  for (const [index, nama] of NAMA_DUSUN.entries()) {
    await prisma.dusun.upsert({
      where: { nama },
      update: { urutan: index + 1 },
      create: { nama, urutan: index + 1 },
    });
  }
  console.log(`${NAMA_DUSUN.length} dusun siap.`);
}

async function seedKriteria(): Promise<void> {
  const jumlah = await prisma.kriteria.count();
  if (jumlah > 0) {
    console.log("Kriteria sudah ada, seed kriteria dilewati.");
    return;
  }
  for (const [index, k] of KRITERIA_AWAL.entries()) {
    await prisma.kriteria.create({ data: { ...k, urutan: index + 1 } });
  }
  console.log(`${KRITERIA_AWAL.length} kriteria awal dibuat.`);
}

async function main(): Promise<void> {
  await seedAdmin();
  await seedDusun();
  await seedKriteria();
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
