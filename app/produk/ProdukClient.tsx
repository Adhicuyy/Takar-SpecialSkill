"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { KategoriArt } from "@/components/ilustrasi/KategoriArt";
import { MenuArt } from "@/components/ilustrasi/MenuArt";
import { TombolSedang } from "@/components/ui/TombolSedang";
import { MENU } from "@/lib/data-contoh";
import { rupiah } from "@/lib/format";
import { marginPersen, marginRendah, stokSedikit } from "@/lib/hitung";
import { jenisMenuAman, type Produk } from "@/lib/produk";
import { createClient } from "@/lib/supabase/client";

export type ProdukClientProps = {
  menuAwal: Produk[];
};

export function ProdukClient({ menuAwal }: ProdukClientProps) {
  const router = useRouter();
  const [menu, setMenu] = useState<Produk[]>(menuAwal);
  const [kategoriAktif, setKategoriAktif] = useState("Semua");
  const [sedangIsiContoh, setSedangIsiContoh] = useState(false);
  const [idKonfirmasiHapus, setIdKonfirmasiHapus] = useState<string | null>(
    null
  );
  const [idSedangHapus, setIdSedangHapus] = useState<string | null>(null);
  const [pesanError, setPesanError] = useState<string | null>(null);

  const kategoriUnik = useMemo(() => {
    const daftar: string[] = [];
    for (const item of menu) {
      if (!daftar.includes(item.kategori)) {
        daftar.push(item.kategori);
      }
    }
    return daftar;
  }, [menu]);

  const kategoriDipakai = kategoriUnik.includes(kategoriAktif)
    ? kategoriAktif
    : "Semua";

  const menuTersaring = useMemo(() => {
    if (kategoriDipakai === "Semua") return menu;
    return menu.filter((item) => item.kategori === kategoriDipakai);
  }, [menu, kategoriDipakai]);

  const menuTanpaHpp = useMemo(
    () => menu.filter((item) => item.hpp === null),
    [menu]
  );

  async function handleIsiContoh() {
    setPesanError(null);
    setSedangIsiContoh(true);
    try {
      const supabase = createClient();
      const barisBaru = MENU.map((item) => ({
        nama: item.nama,
        kategori: item.kategori,
        harga: item.harga,
        hpp: item.hpp,
        stok: item.stok,
        ilustrasi: item.ilustrasi,
      }));

      const { data, error } = await supabase
        .from("products")
        .insert(barisBaru)
        .select("id, nama, kategori, harga, hpp, stok, ilustrasi, dibuat_pada");

      if (error || !data) {
        setPesanError("Gagal mengisi menu contoh. Coba lagi.");
        return;
      }

      setMenu(data as Produk[]);
      setKategoriAktif("Semua");
      router.refresh();
    } finally {
      setSedangIsiContoh(false);
    }
  }

  async function handleHapusBaris(id: string) {
    setPesanError(null);
    setIdSedangHapus(id);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("products").delete().eq("id", id);

      if (error) {
        setPesanError("Gagal menghapus menu. Coba lagi.");
        return;
      }

      setMenu((sebelumnya) => sebelumnya.filter((item) => item.id !== id));
      setIdKonfirmasiHapus((saatIni) => (saatIni === id ? null : saatIni));
      router.refresh();
    } finally {
      setIdSedangHapus(null);
    }
  }

  return (
    <main className="flex flex-col gap-5 px-4 pt-3 pb-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <h1 className="text-[32px] leading-tight font-extrabold tracking-[-0.5px] sm:text-[40px]">
            Produk
          </h1>
          <span className="text-base text-abu tabular-nums">
            {menu.length} menu
          </span>
        </div>

        {menu.length > 0 && (
          <TombolSedang href="/produk/tambah">Tambah menu</TombolSedang>
        )}
      </div>

      {pesanError && (
        <p role="alert" className="text-sm text-merah">
          {pesanError}
        </p>
      )}

      {menu.length === 0 && (
        <div className="relative flex flex-col items-start gap-4 overflow-hidden rounded-panel bg-white p-7">
          <KategoriArt
            jenis="semua"
            className="pointer-events-none absolute -right-10 -bottom-12 size-56 text-garis-muda"
          />
          <h2 className="relative text-[22px] font-bold">
            Belum ada menu di tokomu.
          </h2>
          <p className="relative max-w-[460px] text-base text-tinta-2">
            Pakai menu yang sudah kamu siapkan di Camp 1, atau tambah satu per
            satu.
          </p>
          <div className="relative flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleIsiContoh}
              disabled={sedangIsiContoh}
              className="flex min-h-14 items-center gap-3 rounded-full bg-mustard py-1.5 pr-[22px] pl-1.5 text-base font-bold text-tinta transition-colors duration-150 disabled:bg-nonaktif disabled:text-white"
            >
              <span className="grid size-11 place-items-center rounded-full bg-white text-tinta">
                <Sparkles className="size-5" />
              </span>
              {sedangIsiContoh ? "Menyimpan..." : "Isi dengan menu contoh"}
            </button>
            <TombolSedang href="/produk/tambah">Tambah menu</TombolSedang>
          </div>
        </div>
      )}

      {menu.length > 0 && (
        <>
          {menuTanpaHpp.length > 0 && (
            <div className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-kartu bg-mustard px-6 py-5 text-tinta">
              <p className="relative text-base font-semibold">
                {menuTanpaHpp.length} menu belum punya HPP. Hitung dulu supaya
                labanya bisa dilihat di Laporan.
              </p>
              <Link
                href={`/produk/${menuTanpaHpp[0].id}/hpp`}
                className="relative inline-flex min-h-12 items-center rounded-full bg-tinta px-[22px] text-[15px] font-bold text-white transition-colors duration-150"
              >
                Hitung HPP
              </Link>
            </div>
          )}

          <div
            role="group"
            aria-label="Filter kategori"
            className="flex flex-wrap gap-2"
          >
            {["Semua", ...kategoriUnik].map((kategori) => {
              const aktif = kategoriDipakai === kategori;
              return (
                <button
                  key={kategori}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => setKategoriAktif(kategori)}
                  className={`min-h-11 rounded-full px-5 text-[15px] font-semibold transition-colors duration-150 ${
                    aktif
                      ? "bg-tinta text-white"
                      : "bg-white text-tinta hover:bg-krem-tua"
                  }`}
                >
                  {kategori}
                </button>
              );
            })}
          </div>

          <div className="overflow-x-auto rounded-[30px] bg-white p-2.5">
            <table className="w-full min-w-[860px] border-separate border-spacing-y-1.5 text-base">
              <thead>
                <tr className="text-left text-sm text-abu">
                  <th className="px-4 py-2 font-semibold">Menu</th>
                  <th className="px-4 py-2 text-right font-semibold">
                    Harga jual
                  </th>
                  <th className="px-4 py-2 text-right font-semibold">HPP</th>
                  <th className="px-4 py-2 text-right font-semibold">Margin</th>
                  <th className="px-4 py-2 text-right font-semibold">Stok</th>
                  <th className="px-4 py-2 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {menuTersaring.map((item, indeks) => {
                  const margin = marginPersen(item.harga, item.hpp);
                  const rendah = marginRendah(margin);
                  const stokKurang = stokSedikit(item.stok);
                  const kelasBaris = indeks % 2 === 0 ? "bg-baris" : "bg-white";

                  return (
                    <tr key={item.id} className={kelasBaris}>
                      <th
                        scope="row"
                        className="rounded-l-baris py-2 pr-4 pl-2 text-left font-bold"
                      >
                        <div className="flex items-center gap-3">
                          <div className="grid size-[60px] shrink-0 place-items-center rounded-thumb bg-krem-tua">
                            <MenuArt
                              jenis={jenisMenuAman(item.ilustrasi)}
                              className="size-12"
                            />
                          </div>
                          <div className="flex flex-col leading-tight">
                            <span className="text-base font-bold">
                              {item.nama}
                            </span>
                            <span className="text-sm font-normal text-abu">
                              {item.kategori}
                            </span>
                          </div>
                        </div>
                      </th>
                      <td className="px-4 py-2 text-right font-semibold tabular-nums">
                        {rupiah(item.harga)}
                      </td>
                      <td className="px-4 py-2 text-right text-tinta-2 tabular-nums">
                        {item.hpp !== null ? rupiah(item.hpp) : "-"}
                      </td>
                      <td className="px-4 py-2 text-right">
                        <span
                          className={`inline-block rounded-full px-3 py-1.5 text-[15px] font-bold tabular-nums ${
                            margin === null
                              ? "bg-krem-tua text-abu"
                              : rendah
                                ? "bg-salmon text-merah"
                                : "bg-hijau-muda text-hijau"
                          }`}
                        >
                          {margin === null ? "-" : `${margin}%`}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-right">
                        <span
                          className={`inline-block rounded-full px-3 py-1.5 text-[15px] font-bold tabular-nums ${
                            stokKurang
                              ? "bg-salmon text-merah"
                              : "bg-krem-tua text-abu"
                          }`}
                        >
                          {item.stok}
                        </span>
                      </td>
                      <td className="rounded-r-baris px-4 py-2 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {idKonfirmasiHapus === item.id ? (
                            <>
                              <span className="text-[15px] font-semibold whitespace-nowrap text-merah">
                                Hapus menu?
                              </span>
                              <button
                                type="button"
                                onClick={() => handleHapusBaris(item.id)}
                                disabled={idSedangHapus === item.id}
                                className="inline-flex min-h-11 items-center rounded-full bg-merah-terang px-[18px] text-[15px] font-semibold whitespace-nowrap text-white transition-colors duration-150 disabled:bg-nonaktif"
                              >
                                {idSedangHapus === item.id
                                  ? "Menghapus..."
                                  : "Ya, dihapus"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setIdKonfirmasiHapus(null)}
                                disabled={idSedangHapus === item.id}
                                className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-hijau px-[18px] text-[15px] font-semibold whitespace-nowrap text-hijau transition-colors duration-150 hover:bg-krem"
                              >
                                Batal, gak jadi
                              </button>
                            </>
                          ) : (
                            <>
                              <Link
                                href={`/produk/${item.id}/hpp`}
                                className={
                                  item.hpp === null
                                    ? "inline-flex min-h-11 items-center rounded-full bg-mustard px-[18px] text-[15px] font-bold whitespace-nowrap text-tinta transition-colors duration-150 hover:bg-mustard-muda"
                                    : "inline-flex min-h-11 items-center rounded-full border-[1.5px] border-hijau px-[18px] text-[15px] font-semibold whitespace-nowrap text-hijau transition-colors duration-150 hover:bg-krem"
                                }
                              >
                                {item.hpp === null ? "Hitung HPP" : "Ubah HPP"}
                              </Link>
                              <button
                                type="button"
                                onClick={() => setIdKonfirmasiHapus(item.id)}
                                aria-label={`Hapus ${item.nama}`}
                                className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-merah px-[18px] text-[15px] font-semibold whitespace-nowrap text-merah transition-colors duration-150 hover:bg-salmon"
                              >
                                Hapus
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </main>
  );
}
