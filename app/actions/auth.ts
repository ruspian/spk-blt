"use server";

import { AuthError, CredentialsSignin } from "next-auth";
import { signIn, signOut } from "@/auth";
import { loginSchema } from "@/lib/validation";
import { LoginState } from "@/types/action.auth";

export async function loginAction(
  _sebelumnya: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "Username dan password wajib diisi dengan benar." };
  }

  try {
    await signIn("credentials", {
      username: parsed.data.username,
      password: parsed.data.password,
      redirectTo: "/admin",
    });
  } catch (error) {
    if (error instanceof CredentialsSignin) {
      return {
        error: "Username atau password salah, atau akun terkunci sementara.",
      };
    }
    // Galat lain dari proses login (mis. database mati) bukan salah kata sandi
    if (error instanceof AuthError) {
      console.error(error);
      return {
        error:
          "Login belum bisa diproses karena ada gangguan pada server atau database. Coba lagi sebentar lagi.",
      };
    }
    throw error; // redirect internal Next.js harus dilempar ulang
  }

  return { error: null };
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/login" });
}
