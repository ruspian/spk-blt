import Link from "next/link";
import { LoginForm } from "@/components/login-form";
import { Card } from "@/components/ui";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
            Pemerintah Desa Banuroja
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Masuk Sebagai Admin
          </h1>
          <p className="mt-1 text-sm text-slate-600">Khusus aparatur desa.</p>
        </div>

        <Card>
          <LoginForm />
        </Card>

        <p className="mt-4 text-center text-sm text-slate-600">
          Warga?{" "}
          <Link
            href="/cek-penerima"
            className="font-medium text-emerald-700 hover:underline"
          >
            Lihat penerima BLT
          </Link>
        </p>
        <p className="mt-2 text-center text-sm text-slate-600">
          <Link href="/" className="hover:underline">
            Kembali ke beranda
          </Link>
        </p>
      </div>
    </main>
  );
}
