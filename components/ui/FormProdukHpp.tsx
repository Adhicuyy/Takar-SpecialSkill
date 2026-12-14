"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronDown, Plus, X } from "lucide-react";
import { KategoriArt } from "@/components/ilustrasi/KategoriArt";
import {
  DAFTAR_ILUSTRASI,
  MenuArt,
  type JenisMenu,
} from "@/components/ilustrasi/MenuArt";
import { TombolBesar } from "@/components/ui/TombolBesar";
import { rupiah } from "@/lib/format";
import {
  biayaBahan,
  DAFTAR_SATUAN,
  hargaJualDisarankan,
  hppPerPorsi,
  labaPerPorsi,
  RESEP_KOSONG,
  totalBahan,
  totalProduksi,
  type Bahan,
  type Resep,
  type Satuan,
} from "@/lib/hitung";
import type { Produk } from "@/lib/produk";
import { createClient } from "@/lib/supabase/client";

type FormBahan = {
  idLokal: string;
  nama: string;
  harga_beli: string;
  jumlah_beli: string;
  satuan_beli: Satuan;
  dipakai: string;
  satuan_pakai: Satuan;
};

type ErrorProduk = Partial<Record<"nama" | "kategori" | "harga" | "stok", string>>;

function buatBahanKosong(idLokal: string): FormBahan {
  return {
    idLokal,
    nama: "",
    harga_beli: "",
    jumlah_beli: "",
    satuan_beli: "gram",
    dipakai: "",
    satuan_pakai: "gram",
  };
}

function adalahAngkaValid(
  teks: string,
  opsi?: { wajib?: boolean; bolehDesimal?: boolean; harusPositif?: boolean }
): boolean {
  const bersih = teks.trim().replace(",", ".");
  if (bersih === "") return !opsi?.wajib;
  const pola = opsi?.bolehDesimal ? /^\d+(\.\d+)?$/ : /^\d+$/;
  if (!pola.test(bersih)) return false;
  if (opsi?.harusPositif) return Number(bersih) > 0;
  return true;
}

function keAngka(teks: string): number {
  const bersih = teks.trim().replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(bersih)) return 0;
  return Number(bersih);
}

function konversiBahan(b: FormBahan): Bahan {
  return {
    nama: b.nama.trim(),
    harga_beli: keAngka(b.harga_beli),
    jumlah_beli: keAngka(b.jumlah_beli),
    satuan_beli: b.satuan_beli,
    dipakai: keAngka(b.dipakai),
    satuan_pakai: b.satuan_pakai,
  };
}

export type FormProdukHppProps =
  | {
      mode: "tambah";
      menu?: undefined;
      kategoriTersedia: string[];
    }
  | {
      mode: "ubah";
      menu: Produk;
      kategoriTersedia: string[];
    };

/**
 * Halaman form 2 kolom terpadu untuk Tambah menu dan Hitung/Ubah HPP:
 * informasi produk + kalkulator resep di kiri, panel hijau Rincian HPP di kanan.
 */
export function FormProdukHpp(props: FormProdukHppProps) {
  const { mode, kategoriTersedia } = props;
  const menu = props.mode === "ubah" ? props.menu : null;
  const router = useRouter();

  const resepAwal = menu?.resep ?? RESEP_KOSONG;
  const penghitungId = useRef(resepAwal.bahan.length + 1);

  // State informasi produk
  const [nama, setNama] = useState(menu?.nama ?? "");
  const [kategori, setKategori] = useState(menu?.kategori ?? "");
  const [harga, setHarga] = useState(menu ? String(menu.harga) : "");
  const [stok, setStok] = useState(menu ? String(menu.stok) : "");
  const [ilustrasi, setIlustrasi] = useState<JenisMenu>(
    menu?.ilustrasi ?? "kopi-susu"
  );

  // State resep & kalkulator HPP
  const [porsi, setPorsi] = useState(String(resepAwal.porsi || 1));
  const [margin, setMargin] = useState(String(resepAwal.margin ?? 50));
  const [tenagaKerja, setTenagaKerja] = useState(
    String(resepAwal.tenaga_kerja ?? 0)
  );
  const [biayaLain, setBiayaLain] = useState(String(resepAwal.biaya_lain ?? 0));
  const [daftarBahan, setDaftarBahan] = useState<FormBahan[]>(() => {
    if (menu?.resep && menu.resep.bahan.length > 0) {
      return menu.resep.bahan.map((b, i) => ({
        idLokal: `bahan-${i + 1}`,
        nama: b.nama,
        harga_beli: String(b.harga_beli),
        jumlah_beli: String(b.jumlah_beli),
        satuan_beli: b.satuan_beli,
        dipakai: String(b.dipakai),
        satuan_pakai: b.satuan_pakai,
      }));
    }
    return [buatBahanKosong("bahan-1")];
  });

  const [tampilkanValidasi, setTampilkanValidasi] = useState(false);
  const [errorProduk, setErrorProduk] = useState<ErrorProduk>({});
  const [pesanSimpanError, setPesanSimpanError] = useState<string | null>(null);
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false);

  const bahanResep = useMemo(
    () => daftarBahan.map(konversiBahan),
    [daftarBahan]
  );

  const resepSekarang: Resep = useMemo(
    () => ({
      porsi: keAngka(porsi),
      margin: keAngka(margin),
      bahan: bahanResep,
      tenaga_kerja: keAngka(tenagaKerja),
      biaya_lain: keAngka(biayaLain),
    }),
    [porsi, margin, bahanResep, tenagaKerja, biayaLain]
  );

  const adaIsiResep = useMemo(() => {
    const adaBahan = daftarBahan.some(
      (b) =>
        b.nama.trim() !== "" ||
        keAngka(b.harga_beli) > 0 ||
        keAngka(b.dipakai) > 0
    );
    return (
      adaBahan ||
      keAngka(tenagaKerja) > 0 ||
      keAngka(biayaLain) > 0
    );
  }, [daftarBahan, tenagaKerja, biayaLain]);

  const totalBiayaBahan = totalBahan(resepSekarang.bahan);
  const totalBiayaProduksi = totalProduksi(resepSekarang);
  const hppDariResep = hppPerPorsi(resepSekarang);
  const hppAktif =
    adaIsiResep || menu?.resep
      ? hppDariResep
      : (menu?.hpp ?? 0);
  const hargaDisarankan = hargaJualDisarankan(hppAktif, resepSekarang.margin);

  const hargaValid = adalahAngkaValid(harga, { wajib: true });
  const nilaiHarga = hargaValid ? keAngka(harga) : 0;
  const acuanHargaLaba =
    harga.trim() !== "" && hargaValid ? nilaiHarga : hargaDisarankan;
  const labaTampil = labaPerPorsi(acuanHargaLaba, hppAktif);

  const hargaDiBawahHpp =
    harga.trim() !== "" &&
    hargaValid &&
    hppAktif > 0 &&
    nilaiHarga < Math.round(hppAktif);

  const porsiError =
    adaIsiResep && !adalahAngkaValid(porsi, { wajib: true, harusPositif: true })
      ? "Porsi harus angka lebih dari 0."
      : !adalahAngkaValid(porsi, { harusPositif: porsi.trim() !== "" })
        ? "Porsi harus angka lebih dari 0."
        : null;
  const marginError =
    !adalahAngkaValid(margin, { wajib: true }) || keAngka(margin) > 95
      ? "Target margin harus angka 0 sampai 95."
      : null;
  const tenagaKerjaError = !adalahAngkaValid(tenagaKerja)
    ? "Tenaga kerja tidak boleh minus."
    : null;
  const biayaLainError = !adalahAngkaValid(biayaLain)
    ? "Biaya lain tidak boleh minus."
    : null;

  const adaSatuanTidakCocok = bahanResep.some((b) => biayaBahan(b) === null);
  const adaAngkaBahanSalah = daftarBahan.some(
    (b) =>
      !adalahAngkaValid(b.harga_beli) ||
      !adalahAngkaValid(b.jumlah_beli, { bolehDesimal: true }) ||
      !adalahAngkaValid(b.dipakai, { bolehDesimal: true })
  );

  function tambahBarisBahan() {
    const idBaru = `bahan-${penghitungId.current}`;
    penghitungId.current += 1;
    setDaftarBahan((sebelumnya) => [...sebelumnya, buatBahanKosong(idBaru)]);
  }

  function ubahBarisBahan<K extends keyof FormBahan>(
    idLokal: string,
    kolom: K,
    nilai: FormBahan[K]
  ) {
    setPesanSimpanError(null);
    setDaftarBahan((sebelumnya) =>
      sebelumnya.map((b) =>
        b.idLokal === idLokal ? { ...b, [kolom]: nilai } : b
      )
    );
  }

  function hapusBarisBahan(idLokal: string) {
    setPesanSimpanError(null);
    setDaftarBahan((sebelumnya) =>
      sebelumnya.filter((b) => b.idLokal !== idLokal)
    );
  }

  function validasiInformasiProduk(): {
    valid: boolean;
    namaBersih: string;
    kategoriBersih: string;
    hargaFinal: number;
    stokFinal: number;
  } {
    const err: ErrorProduk = {};
    const namaBersih = nama.trim();
    const kategoriBersih = kategori.trim();

    if (!namaBersih) {
      err.nama = "Nama menu wajib diisi.";
    }
    if (!kategoriBersih) {
      err.kategori = "Kategori wajib diisi.";
    }
    if (!adalahAngkaValid(harga, { wajib: true })) {
      err.harga = "Harga jual harus angka bulat 0 atau lebih.";
    }
    if (!adalahAngkaValid(stok, { wajib: true })) {
      err.stok = "Stok harus angka bulat 0 atau lebih.";
    }

    setErrorProduk(err);
    return {
      valid: Object.keys(err).length === 0,
      namaBersih,
      kategoriBersih,
      hargaFinal: keAngka(harga),
      stokFinal: keAngka(stok),
    };
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTampilkanValidasi(true);
    setPesanSimpanError(null);

    const hasilProduk = validasiInformasiProduk();
    if (!hasilProduk.valid) {
      setPesanSimpanError("Lengkapi informasi menu yang masih salah atau kosong.");
      return;
    }

    if (
      porsiError ||
      marginError ||
      tenagaKerjaError ||
      biayaLainError ||
      adaAngkaBahanSalah
    ) {
      setPesanSimpanError("Periksa kembali angka resep yang masih salah.");
      return;
    }

    if (adaSatuanTidakCocok) {
      setPesanSimpanError("Satuan beli dan pakai harus sejenis.");
      return;
    }

    setSedangMenyimpan(true);
    try {
      const bahanDisimpan = daftarBahan
        .filter(
          (b) =>
            b.nama.trim() !== "" ||
            keAngka(b.harga_beli) > 0 ||
            keAngka(b.dipakai) > 0
        )
        .map(konversiBahan);

      const porsiFinal = keAngka(porsi) > 0 ? keAngka(porsi) : 1;
      const resepFinal: Resep = {
        porsi: porsiFinal,
        margin: keAngka(margin),
        bahan: bahanDisimpan,
        tenaga_kerja: keAngka(tenagaKerja),
        biaya_lain: keAngka(biayaLain),
      };

      const simpanResep = adaIsiResep || Boolean(menu?.resep);
      const hppBulat = simpanResep
        ? Math.round(hppPerPorsi(resepFinal))
        : (menu?.hpp ?? null);

      const payload = {
        nama: hasilProduk.namaBersih,
        kategori: hasilProduk.kategoriBersih,
        harga: hasilProduk.hargaFinal,
        stok: hasilProduk.stokFinal,
        ilustrasi,
        resep: simpanResep ? resepFinal : null,
        hpp: hppBulat,
      };

      const supabase = createClient();
      const { error } =
        mode === "ubah" && menu
          ? await supabase.from("products").update(payload).eq("id", menu.id)
          : await supabase.from("products").insert(payload);

      if (error) {
        setPesanSimpanError(
          mode === "ubah"
            ? "Gagal menyimpan perubahan menu. Coba lagi."
            : "Gagal menambah menu baru. Coba lagi."
        );
        return;
      }

      router.push("/produk");
      router.refresh();
    } catch {
      setPesanSimpanError("Gagal menyimpan data menu. Coba lagi.");
    } finally {
      setSedangMenyimpan(false);
    }
  }

  const judulHalaman =
    mode === "tambah"
      ? nama.trim() || "Tambah menu"
      : nama.trim() || menu?.nama || "Ubah menu";

  return (
    <main className="px-4 pt-3 pb-8 sm:px-8">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-wrap items-start gap-6"
      >
        <section
          aria-label={mode === "tambah" ? "Form tambah menu dan HPP" : "Form ubah menu dan HPP"}
          className="flex min-w-0 flex-[999_1_520px] flex-col gap-6 rounded-panel bg-white p-7"
        >
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/produk"
              aria-label="Kembali ke Produk"
              className="grid size-[52px] shrink-0 place-items-center rounded-full border-[1.5px] border-hijau text-hijau transition-colors duration-150 hover:bg-krem"
            >
              <ArrowLeft className="size-[22px]" strokeWidth={2.25} />
            </Link>
            <div className="grid size-[76px] shrink-0 place-items-center rounded-thumb bg-krem-tua">
              <MenuArt jenis={ilustrasi} className="size-14" />
            </div>
            <div className="flex min-w-0 flex-col gap-0.5">
              <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.5px] sm:text-[32px]">
                {judulHalaman}
              </h1>
              <p className="text-sm text-abu tabular-nums">
                {mode === "tambah"
                  ? "Isi detail produk sekaligus hitung HPP dari resep"
                  : `${kategori.trim() || "-"} · Harga jual ${
                      harga.trim() !== "" && hargaValid
                        ? rupiah(nilaiHarga)
                        : rupiah(menu?.harga ?? 0)
                    }`}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="text-[22px] font-bold">Informasi menu</h2>

            <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="menu-nama" className="text-[15px] font-semibold">
                  Nama menu
                </label>
                <input
                  id="menu-nama"
                  type="text"
                  value={nama}
                  onChange={(e) => {
                    setPesanSimpanError(null);
                    setNama(e.target.value);
                  }}
                  className={`h-[52px] rounded-full border-[1.5px] bg-white px-5 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
                    errorProduk.nama ? "border-merah" : "border-hijau"
                  }`}
                />
                {errorProduk.nama && (
                  <span className="text-sm text-merah">{errorProduk.nama}</span>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="menu-kategori"
                  className="text-[15px] font-semibold"
                >
                  Kategori
                </label>
                <input
                  id="menu-kategori"
                  type="text"
                  list="daftar-kategori"
                  value={kategori}
                  onChange={(e) => {
                    setPesanSimpanError(null);
                    setKategori(e.target.value);
                  }}
                  className={`h-[52px] rounded-full border-[1.5px] bg-white px-5 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
                    errorProduk.kategori ? "border-merah" : "border-hijau"
                  }`}
                />
                <datalist id="daftar-kategori">
                  {kategoriTersedia.map((k) => (
                    <option key={k} value={k} />
                  ))}
                </datalist>
                {errorProduk.kategori && (
                  <span className="text-sm text-merah">
                    {errorProduk.kategori}
                  </span>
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
                  onChange={(e) => {
                    setPesanSimpanError(null);
                    setHarga(e.target.value);
                  }}
                  className={`h-[52px] rounded-full border-[1.5px] bg-white px-5 text-base tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
                    errorProduk.harga ? "border-merah" : "border-hijau"
                  }`}
                />
                {errorProduk.harga ? (
                  <span className="text-sm text-merah">{errorProduk.harga}</span>
                ) : hargaDiBawahHpp ? (
                  <span className="text-sm text-merah">
                    Harga jual di bawah HPP, setiap penjualan merugi.
                  </span>
                ) : (
                  <span className="text-sm text-abu">
                    Tanpa titik, misalnya 20000
                  </span>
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
                  onChange={(e) => {
                    setPesanSimpanError(null);
                    setStok(e.target.value);
                  }}
                  className={`h-[52px] rounded-full border-[1.5px] bg-white px-5 text-base tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
                    errorProduk.stok ? "border-merah" : "border-hijau"
                  }`}
                />
                {errorProduk.stok && (
                  <span className="text-sm text-merah">{errorProduk.stok}</span>
                )}
              </div>
            </div>

            <fieldset className="flex flex-col gap-2.5">
              <legend className="mb-2.5 text-[15px] font-semibold">
                Ilustrasi
              </legend>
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
          </div>

          <div className="flex flex-col gap-4 border-t border-garis-muda pt-6">
            <h2 className="text-[22px] font-bold">Resep & perhitungan HPP</h2>

            <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="resep-porsi"
                  className="text-[15px] font-semibold"
                >
                  Porsi per produksi
                </label>
                <input
                  id="resep-porsi"
                  type="text"
                  inputMode="numeric"
                  value={porsi}
                  onChange={(e) => {
                    setPesanSimpanError(null);
                    setPorsi(e.target.value);
                  }}
                  className={`h-[52px] rounded-full border-[1.5px] bg-white px-5 text-base tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
                    (tampilkanValidasi || porsi !== "") && porsiError
                      ? "border-merah"
                      : "border-hijau"
                  }`}
                />
                {(tampilkanValidasi || porsi !== "") && porsiError ? (
                  <span className="text-sm text-merah">{porsiError}</span>
                ) : (
                  <span className="text-sm text-abu">
                    Jumlah porsi yang dihasilkan dalam 1 resep
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="resep-margin"
                  className="text-[15px] font-semibold"
                >
                  Target margin (%)
                </label>
                <input
                  id="resep-margin"
                  type="text"
                  inputMode="numeric"
                  value={margin}
                  onChange={(e) => {
                    setPesanSimpanError(null);
                    setMargin(e.target.value);
                  }}
                  className={`h-[52px] rounded-full border-[1.5px] bg-white px-5 text-base tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
                    (tampilkanValidasi || margin !== "") && marginError
                      ? "border-merah"
                      : "border-hijau"
                  }`}
                />
                {(tampilkanValidasi || margin !== "") && marginError ? (
                  <span className="text-sm text-merah">{marginError}</span>
                ) : (
                  <span className="text-sm text-abu">Bawaan 50%</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-[18px] font-bold">Bahan</h3>

            <div className="flex flex-col gap-3">
              {daftarBahan.map((baris, indeks) => {
                const bahanObjek = konversiBahan(baris);
                const hasilBiaya = biayaBahan(bahanObjek);
                const satuanSalah = hasilBiaya === null;
                const hargaSalah = !adalahAngkaValid(baris.harga_beli);
                const jumlahBeliSalah = !adalahAngkaValid(baris.jumlah_beli, {
                  bolehDesimal: true,
                });
                const dipakaiSalah = !adalahAngkaValid(baris.dipakai, {
                  bolehDesimal: true,
                });

                return (
                  <div
                    key={baris.idLokal}
                    className="flex flex-col gap-3 rounded-[22px] bg-baris p-4"
                  >
                    <div className="flex flex-wrap items-end gap-3">
                      <div className="flex min-w-[180px] flex-1 flex-col gap-1.5">
                        <label
                          htmlFor={`bahan-nama-${baris.idLokal}`}
                          className="text-[15px] font-semibold"
                        >
                          Bahan {indeks + 1}
                        </label>
                        <input
                          id={`bahan-nama-${baris.idLokal}`}
                          type="text"
                          value={baris.nama}
                          onChange={(e) =>
                            ubahBarisBahan(baris.idLokal, "nama", e.target.value)
                          }
                          className="h-11 rounded-full border-[1.5px] border-garis bg-white px-4 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-mustard"
                        />
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-base font-bold text-hijau tabular-nums">
                          {hasilBiaya === null ? "-" : rupiah(hasilBiaya)}
                        </span>
                        <button
                          type="button"
                          onClick={() => hapusBarisBahan(baris.idLokal)}
                          aria-label={`Hapus bahan ${indeks + 1}`}
                          className="grid size-11 shrink-0 place-items-center rounded-full bg-white transition-colors duration-150 hover:bg-krem-tua"
                        >
                          <X className="size-5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
                      <div className="flex flex-col gap-1.5">
                        <span className="text-sm font-semibold text-abu">
                          Beli
                        </span>
                        <div className="grid grid-cols-[1.2fr_0.9fr_1fr] gap-2">
                          <div className="flex flex-col gap-1">
                            <label
                              htmlFor={`bahan-harga-${baris.idLokal}`}
                              className="text-[13px] font-semibold text-abu"
                            >
                              Harga (Rp)
                            </label>
                            <input
                              id={`bahan-harga-${baris.idLokal}`}
                              type="text"
                              inputMode="numeric"
                              value={baris.harga_beli}
                              onChange={(e) =>
                                ubahBarisBahan(
                                  baris.idLokal,
                                  "harga_beli",
                                  e.target.value
                                )
                              }
                              className={`h-11 w-full rounded-full border-[1.5px] bg-white px-3.5 text-base tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
                                hargaSalah ? "border-merah" : "border-garis"
                              }`}
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label
                              htmlFor={`bahan-jumlah-beli-${baris.idLokal}`}
                              className="text-[13px] font-semibold text-abu"
                            >
                              Jumlah
                            </label>
                            <input
                              id={`bahan-jumlah-beli-${baris.idLokal}`}
                              type="text"
                              inputMode="decimal"
                              value={baris.jumlah_beli}
                              onChange={(e) =>
                                ubahBarisBahan(
                                  baris.idLokal,
                                  "jumlah_beli",
                                  e.target.value
                                )
                              }
                              className={`h-11 w-full rounded-full border-[1.5px] bg-white px-3.5 text-base tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
                                jumlahBeliSalah
                                  ? "border-merah"
                                  : "border-garis"
                              }`}
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label
                              htmlFor={`bahan-satuan-beli-${baris.idLokal}`}
                              className="text-[13px] font-semibold text-abu"
                            >
                              Satuan
                            </label>
                            <div className="relative">
                              <select
                                id={`bahan-satuan-beli-${baris.idLokal}`}
                                value={baris.satuan_beli}
                                onChange={(e) =>
                                  ubahBarisBahan(
                                    baris.idLokal,
                                    "satuan_beli",
                                    e.target.value as Satuan
                                  )
                                }
                                className="h-11 w-full appearance-none rounded-full border-[1.5px] border-garis bg-white pr-8 pl-3.5 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-mustard"
                              >
                                {DAFTAR_SATUAN.map((satuan) => (
                                  <option key={satuan} value={satuan}>
                                    {satuan}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown
                                aria-hidden
                                className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-abu"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <span className="text-sm font-semibold text-abu">
                          Dipakai
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex flex-col gap-1">
                            <label
                              htmlFor={`bahan-dipakai-${baris.idLokal}`}
                              className="text-[13px] font-semibold text-abu"
                            >
                              Jumlah
                            </label>
                            <input
                              id={`bahan-dipakai-${baris.idLokal}`}
                              type="text"
                              inputMode="decimal"
                              value={baris.dipakai}
                              onChange={(e) =>
                                ubahBarisBahan(
                                  baris.idLokal,
                                  "dipakai",
                                  e.target.value
                                )
                              }
                              className={`h-11 w-full rounded-full border-[1.5px] bg-white px-3.5 text-base tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
                                dipakaiSalah ? "border-merah" : "border-garis"
                              }`}
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label
                              htmlFor={`bahan-satuan-pakai-${baris.idLokal}`}
                              className="text-[13px] font-semibold text-abu"
                            >
                              Satuan
                            </label>
                            <div className="relative">
                              <select
                                id={`bahan-satuan-pakai-${baris.idLokal}`}
                                value={baris.satuan_pakai}
                                onChange={(e) =>
                                  ubahBarisBahan(
                                    baris.idLokal,
                                    "satuan_pakai",
                                    e.target.value as Satuan
                                  )
                                }
                                className="h-11 w-full appearance-none rounded-full border-[1.5px] border-garis bg-white pr-8 pl-3.5 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-mustard"
                              >
                                {DAFTAR_SATUAN.map((satuan) => (
                                  <option key={satuan} value={satuan}>
                                    {satuan}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown
                                aria-hidden
                                className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-abu"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {satuanSalah && (
                      <p role="alert" className="text-sm text-merah">
                        Satuan beli dan pakai harus sejenis.
                      </p>
                    )}
                    {(hargaSalah || jumlahBeliSalah || dipakaiSalah) && (
                      <p role="alert" className="text-sm text-merah">
                        Harga dan jumlah bahan harus angka 0 atau lebih.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={tambahBarisBahan}
              className="flex min-h-[52px] w-fit items-center gap-2.5 rounded-full border-[1.5px] border-dashed border-hijau py-1 pr-5 pl-1 text-base font-bold text-hijau transition-colors duration-150 hover:bg-krem"
            >
              <span className="grid size-[42px] place-items-center rounded-full bg-hijau-muda">
                <Plus className="size-5" strokeWidth={2.25} />
              </span>
              Tambah bahan
            </button>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-[18px] font-bold">Biaya lain</h3>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="resep-tenaga-kerja"
                  className="text-[15px] font-semibold"
                >
                  Tenaga kerja
                </label>
                <input
                  id="resep-tenaga-kerja"
                  type="text"
                  inputMode="numeric"
                  value={tenagaKerja}
                  onChange={(e) => {
                    setPesanSimpanError(null);
                    setTenagaKerja(e.target.value);
                  }}
                  className={`h-[52px] rounded-full border-[1.5px] bg-white px-5 text-base tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
                    tenagaKerjaError ? "border-merah" : "border-hijau"
                  }`}
                />
                {tenagaKerjaError && (
                  <span className="text-sm text-merah">{tenagaKerjaError}</span>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="resep-biaya-lain"
                  className="text-[15px] font-semibold"
                >
                  Gas, listrik, dan lain-lain
                </label>
                <input
                  id="resep-biaya-lain"
                  type="text"
                  inputMode="numeric"
                  value={biayaLain}
                  onChange={(e) => {
                    setPesanSimpanError(null);
                    setBiayaLain(e.target.value);
                  }}
                  className={`h-[52px] rounded-full border-[1.5px] bg-white px-5 text-base tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
                    biayaLainError ? "border-merah" : "border-hijau"
                  }`}
                />
                {biayaLainError && (
                  <span className="text-sm text-merah">{biayaLainError}</span>
                )}
              </div>
            </div>
          </div>
        </section>

        <aside
          aria-label="Rincian HPP"
          className="relative flex w-full max-w-[440px] flex-[1_1_360px] flex-col gap-5 overflow-hidden rounded-panel bg-hijau p-7 text-white"
        >
          <KategoriArt
            jenis="kopi"
            className="pointer-events-none absolute -top-20 -right-20 size-60 text-hijau-motif"
          />

          <h2 className="relative text-[22px] font-bold">Rincian HPP</h2>

          <div className="relative flex flex-col gap-2.5 text-base">
            <div className="flex justify-between gap-2 text-mint">
              <span>Total biaya bahan</span>
              <span className="font-semibold text-white tabular-nums">
                {rupiah(totalBiayaBahan)}
              </span>
            </div>
            <div className="flex justify-between gap-2 text-mint">
              <span>Tenaga kerja</span>
              <span className="font-semibold text-white tabular-nums">
                {rupiah(resepSekarang.tenaga_kerja)}
              </span>
            </div>
            <div className="flex justify-between gap-2 text-mint">
              <span>Biaya lain</span>
              <span className="font-semibold text-white tabular-nums">
                {rupiah(resepSekarang.biaya_lain)}
              </span>
            </div>
            <div className="flex justify-between gap-2 border-t border-hijau-garis pt-2.5 font-bold">
              <span>Total biaya produksi</span>
              <span className="tabular-nums">{rupiah(totalBiayaProduksi)}</span>
            </div>
          </div>

          <div className="relative grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1 rounded-[22px] bg-hijau-tua p-4">
              <span className="text-sm text-mint">HPP per porsi</span>
              <span className="text-[26px] font-extrabold tabular-nums">
                {rupiah(hppAktif)}
              </span>
            </div>
            <div className="flex flex-col gap-1 rounded-[22px] bg-hijau-tua p-4">
              <span className="text-sm text-mint">Laba per porsi</span>
              <span className="text-[26px] font-extrabold tabular-nums">
                {rupiah(labaTampil)}
              </span>
            </div>
          </div>

          <div className="relative flex flex-col gap-3 rounded-[24px] bg-mustard p-5 text-tinta">
            <div className="flex flex-col gap-1">
              <span className="text-[15px] font-semibold">
                Harga jual disarankan
              </span>
              <span className="text-[44px] leading-none font-extrabold tracking-[-1px] tabular-nums">
                {rupiah(hargaDisarankan)}
              </span>
            </div>
            <span className="text-sm">
              Berdasarkan target margin {resepSekarang.margin}%.
            </span>
            {hargaDisarankan > 0 && nilaiHarga !== hargaDisarankan && (
              <button
                type="button"
                onClick={() => setHarga(String(hargaDisarankan))}
                className="inline-flex min-h-11 w-fit items-center rounded-full bg-tinta px-4 text-[13px] font-semibold text-white transition-colors duration-150"
              >
                Pakai harga disarankan
              </button>
            )}
          </div>

          {pesanSimpanError && (
            <p
              role="alert"
              className="relative rounded-baris bg-salmon px-4 py-2.5 text-sm font-semibold text-merah"
            >
              {pesanSimpanError}
            </p>
          )}

          <div className="relative">
            <TombolBesar
              type="submit"
              varian="putih"
              disabled={sedangMenyimpan}
            >
              {sedangMenyimpan
                ? "Menyimpan..."
                : mode === "tambah"
                  ? "Simpan menu"
                  : "Simpan perubahan"}
            </TombolBesar>
          </div>
        </aside>
      </form>
    </main>
  );
}
