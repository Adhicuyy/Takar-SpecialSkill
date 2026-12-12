"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { BarChart3 } from "lucide-react";
import { KategoriArt } from "@/components/ilustrasi/KategoriArt";
import { Logo } from "@/components/ilustrasi/Logo";
import { TombolBesar } from "@/components/ui/TombolBesar";
import { rupiah } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";

export default function MasukPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [sedangMasuk, setSedangMasuk] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPesanError(null);

    if (!email.trim() || !password) {
      setPesanError("Email atau kata sandi salah.");
      return;
    }

    setSedangMasuk(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setPesanError("Email atau kata sandi salah.");
        return;
      }

      router.replace("/kasir");
      router.refresh();
    } catch {
      setPesanError("Email atau kata sandi salah.");
    } finally {
      setSedangMasuk(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-wrap gap-6 p-6">
      <section
        aria-label="Pengenalan Takar"
        className="relative flex flex-1 basis-[480px] flex-col justify-between gap-8 overflow-hidden rounded-panel bg-hijau p-7 text-white sm:p-10"
      >
        <KategoriArt
          jenis="kopi"
          className="pointer-events-none absolute -right-12 -bottom-12 size-64 text-hijau-motif"
        />

        <div className="relative">
          <Logo terang />
        </div>

        <div className="relative flex flex-col gap-4">
          <h1 className="text-[44px] leading-none font-extrabold tracking-[-1.5px] sm:text-[64px]">
            Jualan ramai,
            <br />
            untung jelas.
          </h1>
          <p className="max-w-[420px] text-base text-mint">
            Kasir, hitung HPP, dan pantau laba kotor harian untuk warung kopi
            dan usaha kecilmu.
          </p>
        </div>

        <div className="relative w-full max-w-[340px] -rotate-2 rounded-[24px] bg-white p-5 text-tinta">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-abu">
              Laba kotor hari ini
            </span>
            <span className="rounded-full bg-hijau-muda px-2.5 py-1 text-[13px] font-semibold text-hijau">
              Margin 56%
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-3">
            <span className="text-[26px] font-extrabold tabular-nums">
              {rupiah(350000)}
            </span>
            <span className="grid size-11 place-items-center rounded-full bg-krem text-hijau">
              <BarChart3 className="size-5" strokeWidth={2} />
            </span>
          </div>
        </div>
      </section>

      <section
        aria-label="Form masuk"
        className="flex flex-1 basis-[480px] flex-col justify-center px-2 py-4 sm:px-8"
      >
        <div className="mx-auto flex w-full max-w-[440px] flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="text-[32px] leading-tight font-extrabold tracking-[-0.5px] sm:text-[40px]">
              Masuk ke tokomu
            </h2>
            <p className="text-base text-abu">
              Pakai email dan kata sandi akun tokomu.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-[15px] font-semibold">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`h-[52px] rounded-full border-[1.5px] bg-white px-5 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
                  pesanError ? "border-merah" : "border-hijau"
                }`}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="password" className="text-[15px] font-semibold">
                Kata sandi
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`h-[52px] rounded-full border-[1.5px] bg-white px-5 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
                  pesanError ? "border-merah" : "border-hijau"
                }`}
              />
            </div>

            <TombolBesar type="submit" disabled={sedangMasuk}>
              {sedangMasuk ? "Memproses..." : "Masuk"}
            </TombolBesar>

            {pesanError && (
              <p role="alert" className="text-sm text-merah">
                {pesanError}
              </p>
            )}
          </form>
        </div>
      </section>
    </main>
  );
}
