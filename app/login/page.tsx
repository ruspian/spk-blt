import Link from "next/link";
import { LoginForm } from "@/components/login-form";

const tautanBawah =
  "inline-flex min-h-11 items-center px-1 font-semibold text-teks underline decoration-karat decoration-2 underline-offset-4 hover:text-karat";

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="masuk w-full max-w-sm">
        <div className="border-2 border-garis bg-panel">
          <div className="flex items-start justify-between gap-3 border-b border-garis bg-strip px-5 py-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-teks-redup">
                Pemerintah Desa Banuroja
              </p>
              <h1 className="mt-1 font-judul text-2xl font-semibold text-teks">
                Masuk Sebagai Admin
              </h1>
              <p className="mt-1 text-sm text-teks-redup">
                Khusus aparatur desa.
              </p>
            </div>
            <span
              aria-hidden="true"
              className="shrink-0 rotate-6 select-none border-2 border-pinus px-2 font-piksel text-base font-bold leading-7 text-pinus"
            >
              ADMIN
            </span>
          </div>
          <div className="p-5">
            <LoginForm />
          </div>
        </div>

        <div className="mt-3 flex flex-col items-center text-sm text-teks-redup">
          <p>
            Warga?{" "}
            <Link href="/cek-penerima" className={tautanBawah}>
              Lihat penerima BLT
            </Link>
          </p>
          <Link href="/" className={tautanBawah}>
            Kembali ke beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
