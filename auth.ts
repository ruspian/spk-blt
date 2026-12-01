import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";

const MAKS_GAGAL_LOGIN = 5;
const DURASI_KUNCI_MS = 15 * 60 * 1000; // 15 menit

// Pembanding untuk username yang tidak ada, agar lama prosesnya sama. Ditulis
// sebagai nilai jadi (bukan hashSync saat modul dimuat) supaya server tidak
// tertahan ratusan milidetik setiap kali baru menyala.
const HASH_PALSU = "$2b$12$q7.yBugmfyw4a9XvGcf7HOULQH.9/4.PsYGs8kohCUO3w67M66.cK";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;
        const { username, password } = parsed.data;

        const admin = await prisma.admin.findUnique({ where: { username } });

        if (!admin) {
          await bcrypt.compare(password, HASH_PALSU);
          return null;
        }

        if (admin.terkunciSampai && admin.terkunciSampai > new Date()) {
          return null;
        }

        const cocok = await bcrypt.compare(password, admin.passwordHash);

        if (!cocok) {
          const gagalBaru = admin.gagalLogin + 1;
          const harusDikunci = gagalBaru >= MAKS_GAGAL_LOGIN;
          await prisma.admin.update({
            where: { id: admin.id },
            data: {
              gagalLogin: harusDikunci ? 0 : gagalBaru,
              terkunciSampai: harusDikunci
                ? new Date(Date.now() + DURASI_KUNCI_MS)
                : null,
            },
          });
          return null;
        }

        if (admin.gagalLogin > 0 || admin.terkunciSampai) {
          await prisma.admin.update({
            where: { id: admin.id },
            data: { gagalLogin: 0, terkunciSampai: null },
          });
        }

        return { id: admin.id, name: admin.nama };
      },
    }),
  ],
});
