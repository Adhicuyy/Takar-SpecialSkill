"use client";

import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import {
  DAFTAR_ILUSTRASI,
  MenuArt,
  type JenisMenu,
} from "@/components/ilustrasi/MenuArt";

export type Produk = {
  id: string;
  nama: string;
  kategori: string;
  harga: number;
  hpp: number | null;
  stok: number;
  ilustrasi: JenisMenu;
  dibuat_pada: string;
};

export type NilaiFormMenu = {
  nama: string;
  kategori: string;
  harga: number;
  hpp: number | null;
  stok: number;
  ilustrasi: JenisMenu;
};

type ErrorForm = Partial<Record<"nama" | "kategori" | "harga" | "hpp" | "stok", string>>;

export type FormMenuProps = {
  menuAwal?: Produk | null;
  kategoriTersedia: string[];
  onSimpan: (nilai: NilaiFormMenu) => Promise<string | null>;
  onHapus?: (id: string) => Promise<string | null>;
  onBatal: () => void;
};

function parseAngkaBulat(teks: string, wajib: boolean): { nilai: number | null; valid: boolean } {
  const bersih = teks.trim();
  if (bersih === "") {
    return { nilai: null, valid: !wajib };
  }
  if (!/^\d+$/.test(bersih)) {
    return { nilai: null, valid: false };
  }
  return { nilai: Number(bersih), valid: true };
}

/** Panel form Tambah dan Ubah menu di halaman /produk (DESIGN.md 6.12). */
export function FormMenu({
  menuAwal,
  kategoriTersedia,
  onSimpan,
  onHapus,
  onBatal,
}: FormMenuProps) {
  const modeUbah = Boolean(menuAwal);
  const [nama, setNama] = useState(menuAwal?.nama ?? "");
  const [kategori, setKategori] = useState(menuAwal?.kategori ?? "");
  const [harga, setHarga] = useState(menuAwal ? String(menuAwal.harga) : "");
  const [hpp, setHpp] = useState(
    menuAwal && menuAwal.hpp !== null ? String(menuAwal.hpp) : ""
  );
  const [stok, setStok] = useState(menuAwal ? String(menuAwal.stok) : "");
  const [ilustrasi, setIlustrasi] = useState<JenisMenu>(
    menuAwal?.ilustrasi ?? "kopi-susu"
  );
  const [errors, setErrors] = useState<ErrorForm>({});
  const [pesanServer, setPesanServer] = useState<string | null>(null);
  const [sedangSimpan, setSedangSimpan] = useState(false);
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);
  const [sedangHapus, setSedangHapus] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPesanServer(null);

    const errorBaru: ErrorForm = {};
    const namaBersih = nama.trim();
    const kategoriBersih = kategori.trim();
    const hasilHarga = parseAngkaBulat(harga, true);
    const hasilHpp = parseAngkaBulat(hpp, false);
    const hasilStok = parseAngkaBulat(stok, true);

    if (!namaBersih) {
      errorBaru.nama = "Nama menu wajib diisi.";
    }
    if (!kategoriBersih) {
      errorBaru.kategori = "Kategori wajib diisi.";
    }
    if (!hasilHarga.valid || hasilHarga.nilai === null) {
      errorBaru.harga = "Harga jual harus angka bulat 0 atau lebih.";
    }
    if (!hasilHpp.valid) {
      errorBaru.hpp = "HPP harus kosong atau angka bulat 0 atau lebih.";
    }
    if (!hasilStok.valid || hasilStok.nilai === null) {
      errorBaru.stok = "Stok harus angka bulat 0 atau lebih.";
    }

    setErrors(errorBaru);
    if (Object.keys(errorBaru).length > 0) return;

    setSedangSimpan(true);
    try {
      const errorSimpan = await onSimpan({
        nama: namaBersih,
        kategori: kategoriBersih,
        harga: hasilHarga.nilai!,
        hpp: hasilHpp.nilai,
        stok: hasilStok.nilai!,
        ilustrasi,
      });
      if (errorSimpan) {
        setPesanServer(errorSimpan);
      }
    } finally {
      setSedangSimpan(false);
    }
  }

  async function handleHapus() {
    if (!menuAwal || !onHapus) return;
    setPesanServer(null);
    setSedangHapus(true);
    try {
      const errorHapus = await onHapus(menuAwal.id);
      if (errorHapus) {
        setPesanServer(errorHapus);
      }
    } finally {
      setSedangHapus(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-5 rounded-panel bg-white p-7"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[22px] font-bold">
          {modeUbah ? "Ubah menu" : "Tambah menu"}
        </h2>
        <button
          type="button"
          onClick={onBatal}
          aria-label="Tutup form"
          className="grid size-11 place-items-center rounded-full bg-krem transition-colors duration-150 hover:bg-krem-tua"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="menu-nama" className="text-[15px] font-semibold">
            Nama menu
          </label>
          <input
            id="menu-nama"
            type="text"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            className={`h-[52px] rounded-full border-[1.5px] bg-white px-5 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
              errors.nama ? "border-merah" : "border-hijau"
            }`}
          />
          {errors.nama && <span className="text-sm text-merah">{errors.nama}</span>}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="menu-kategori" className="text-[15px] font-semibold">
            Kategori
          </label>
          <input
            id="menu-kategori"
            type="text"
            list="daftar-kategori"
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
            className={`h-[52px] rounded-full border-[1.5px] bg-white px-5 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
              errors.kategori ? "border-merah" : "border-hijau"
            }`}
          />
          <datalist id="daftar-kategori">
            {kategoriTersedia.map((k) => (
              <option key={k} value={k} />
            ))}
          </datalist>
          {errors.kategori && (
            <span className="text-sm text-merah">{errors.kategori}</span>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="menu-harga" className="text-[15px] font-semibold">
            Harga jual
          </label>
          <input
            id="menu-harga"
            type="text"
            inputMode="numeric"
            value={harga}
            onChange={(e) => setHarga(e.target.value)}
            className={`h-[52px] rounded-full border-[1.5px] bg-white px-5 text-base tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
              errors.harga ? "border-merah" : "border-hijau"
            }`}
          />
          {errors.harga ? (
            <span className="text-sm text-merah">{errors.harga}</span>
          ) : (
            <span className="text-sm text-abu">Tanpa titik, misalnya 20000</span>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="menu-hpp" className="text-[15px] font-semibold">
            HPP (boleh kosong)
          </label>
          <input
            id="menu-hpp"
            type="text"
            inputMode="numeric"
            value={hpp}
            onChange={(e) => setHpp(e.target.value)}
            className={`h-[52px] rounded-full border-[1.5px] bg-white px-5 text-base tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
              errors.hpp ? "border-merah" : "border-hijau"
            }`}
          />
          {errors.hpp ? (
            <span className="text-sm text-merah">{errors.hpp}</span>
          ) : (
            <span className="text-sm text-abu">Tanpa titik, misalnya 10000</span>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="menu-stok" className="text-[15px] font-semibold">
            Stok
          </label>
          <input
            id="menu-stok"
            type="text"
            inputMode="numeric"
            value={stok}
            onChange={(e) => setStok(e.target.value)}
            className={`h-[52px] rounded-full border-[1.5px] bg-white px-5 text-base tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
              errors.stok ? "border-merah" : "border-hijau"
            }`}
          />
          {errors.stok && <span className="text-sm text-merah">{errors.stok}</span>}
        </div>
      </div>

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-[15px] font-semibold">Ilustrasi</legend>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-2.5">
          {DAFTAR_ILUSTRASI.map((il) => (
            <label
              key={il.jenis}
              className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-thumb border-[1.5px] p-2 transition-colors duration-150 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-mustard ${
                ilustrasi === il.jenis
                  ? "border-hijau bg-[#F6FAF3]"
                  : "border-garis-muda bg-baris"
              }`}
            >
              <input
                type="radio"
                name="ilustrasi"
                value={il.jenis}
                checked={ilustrasi === il.jenis}
                onChange={() => setIlustrasi(il.jenis)}
                className="sr-only"
              />
              <MenuArt jenis={il.jenis} className="size-14" />
              <span className="text-center text-[13px] font-semibold">
                {il.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {pesanServer && (
        <p role="alert" className="text-sm text-merah">
          {pesanServer}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={sedangSimpan || sedangHapus}
            className="flex min-h-14 items-center rounded-full bg-hijau px-7 text-base font-bold text-white transition-colors duration-150 hover:bg-hijau-tua disabled:bg-nonaktif"
          >
            {sedangSimpan ? "Menyimpan..." : "Simpan menu"}
          </button>
          <button
            type="button"
            onClick={onBatal}
            disabled={sedangSimpan || sedangHapus}
            className="flex min-h-11 items-center rounded-full border-[1.5px] border-hijau px-[18px] text-[15px] font-semibold text-hijau transition-colors duration-150 hover:bg-krem"
          >
            Batal
          </button>
        </div>

        {modeUbah && onHapus && (
          <div className="flex flex-wrap items-center gap-2.5">
            {!konfirmasiHapus ? (
              <button
                type="button"
                onClick={() => setKonfirmasiHapus(true)}
                disabled={sedangSimpan || sedangHapus}
                className="flex min-h-11 items-center rounded-full border-[1.5px] border-hijau px-[18px] text-[15px] font-semibold text-hijau transition-colors duration-150 hover:bg-krem"
              >
                Hapus menu
              </button>
            ) : (
              <>
                <span className="text-[15px] font-semibold text-merah">
                  Hapus menu ini?
                </span>
                <button
                  type="button"
                  onClick={handleHapus}
                  disabled={sedangHapus}
                  className="flex min-h-11 items-center rounded-full bg-merah-terang px-[18px] text-[15px] font-semibold text-white transition-colors duration-150 disabled:bg-nonaktif"
                >
                  {sedangHapus ? "Menghapus..." : "Ya, hapus menu ini"}
                </button>
                <button
                  type="button"
                  onClick={() => setKonfirmasiHapus(false)}
                  disabled={sedangHapus}
                  className="flex min-h-11 items-center rounded-full border-[1.5px] border-hijau px-[18px] text-[15px] font-semibold text-hijau transition-colors duration-150 hover:bg-krem"
                >
                  Batal
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </form>
  );
}
