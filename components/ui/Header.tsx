"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { LogoMark } from "@/components/ilustrasi/Logo";
import { PEMILIK, TOKO } from "@/lib/data-contoh";
import { tanggalPanjang } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";

type ItemNavigasi = {
  href: string;
  label: string;
};

const MENU_NAVIGASI: ItemNavigasi[] = [
  { href: "/kasir", label: "Kasir" },
  { href: "/produk", label: "Produk" },
  { href: "/laporan", label: "Laporan" },
];

function inisialNama(nama: string): string {
  const bagian = nama.trim().split(/\s+/).filter(Boolean);
  if (bagian.length === 0) return "TK";
  if (bagian.length === 1) return bagian[0].slice(0, 2).toUpperCase();
  return (bagian[0][0] + bagian[1][0]).toUpperCase();
}

export type HeaderProps = {
  email: string;
};

/** Header aplikasi setelah login (DESIGN.md 6.1). */
export function Header({ email }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sedangKeluar, setSedangKeluar] = useState(false);

  async function handleKeluar() {
    setSedangKeluar(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.replace("/masuk");
      router.refresh();
    } finally {
      setSedangKeluar(false);
    }
  }

  return (
    <header className="flex flex-wrap items-center gap-x-7 gap-y-4 px-4 pt-6 pb-3 sm:px-8">
      <Link href="/kasir" className="flex items-center gap-3 text-hijau">
        <LogoMark className="size-11" />
        <span className="flex flex-col leading-none">
          <span className="text-[26px] font-extrabold tracking-[1px]">
            TAKAR
          </span>
          <span className="text-[13px] font-semibold text-abu">{TOKO}</span>
        </span>
      </Link>

      <p
        suppressHydrationWarning
        className="text-lg font-semibold text-hijau"
      >
        {tanggalPanjang()}
      </p>

      <nav
        aria-label="Menu utama"
        className="flex gap-1 rounded-full bg-white p-[5px]"
      >
        {MENU_NAVIGASI.map((item) => {
          const aktif =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={aktif ? "page" : undefined}
              className={`flex min-h-11 items-center rounded-full px-[22px] text-base font-semibold transition-colors duration-150 ${
                aktif
                  ? "bg-hijau text-white"
                  : "text-tinta hover:bg-krem"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <span className="flex-1" />

      <div className="flex items-center gap-2.5 rounded-full bg-white p-[5px]">
        <span
          aria-hidden
          className="grid size-11 place-items-center rounded-full bg-mustard text-base font-bold"
        >
          {inisialNama(PEMILIK)}
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-[15px] font-semibold">{PEMILIK}</span>
          <span className="text-[13px] text-abu">{email || "Pemilik"}</span>
        </span>
        <button
          type="button"
          onClick={handleKeluar}
          disabled={sedangKeluar}
          aria-label="Keluar"
          className="grid size-11 place-items-center rounded-full bg-krem transition-colors duration-150 hover:bg-krem-tua disabled:text-nonaktif"
        >
          <LogOut className="size-5" strokeWidth={2} />
        </button>
      </div>
    </header>
  );
}
