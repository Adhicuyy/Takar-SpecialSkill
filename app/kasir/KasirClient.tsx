"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KategoriArt } from "@/components/ilustrasi/KategoriArt";
import { DAFTAR_ILUSTRASI, type JenisMenu } from "@/components/ilustrasi/MenuArt";
import type { Produk } from "@/components/ui/FormMenu";
import { KartuKategori, type StatusKategori } from "@/components/ui/KartuKategori";
import { KartuMenu } from "@/components/ui/KartuMenu";
import {
  PanelStruk,
  type ItemPesanan,
  type JenisPesanan,
  type ModeUang,
} from "@/components/ui/PanelStruk";
import { stokSedikit } from "@/lib/hitung";
import { createClient } from "@/lib/supabase/client";

type InfoKategori = {
  nama: string;
  jumlahMenu: number;
  status: StatusKategori;
};

const DAFTAR_JENIS_VALID = new Set<string>(
  DAFTAR_ILUSTRASI.map((item) => item.jenis)
);

function jenisMenuAman(ilustrasi: string): JenisMenu {
  return DAFTAR_JENIS_VALID.has(ilustrasi)
    ? (ilustrasi as JenisMenu)
    : "kopi-susu";
}

function susunDaftarKategori(daftarMenu: Produk[]): InfoKategori[] {
  const perKategori = new Map<string, Produk[]>();

  for (const item of daftarMenu) {
    const daftar = perKategori.get(item.kategori);
    if (daftar) {
      daftar.push(item);
    } else {
      perKategori.set(item.kategori, [item]);
    }
  }

  const hasil: InfoKategori[] = [
    {
      nama: "Semua",
      jumlahMenu: daftarMenu.length,
      status: "Semua menu",
    },
  ];

  for (const [nama, items] of perKategori) {
    const perluRestok = items.some((item) => stokSedikit(item.stok));
    hasil.push({
      nama,
      jumlahMenu: items.length,
      status: perluRestok ? "Perlu restok" : "Tersedia",
    });
  }

  return hasil;
}

export type KasirClientProps = {
  menuAwal: Produk[];
  nomorAwal: number;
};

export function KasirClient({ menuAwal, nomorAwal }: KasirClientProps) {
  const router = useRouter();
  const [daftarMenu, setDaftarMenu] = useState<Produk[]>(menuAwal);
  const [kategoriAktif, setKategoriAktif] = useState("Semua");
  const [pesanan, setPesanan] = useState<ItemPesanan[]>([]);
  const [nomorTransaksi, setNomorTransaksi] = useState(nomorAwal);
  const [jenisPesanan, setJenisPesanan] =
    useState<JenisPesanan>("Makan di sini");
  const [namaPembeli, setNamaPembeli] = useState("");
  const [modeUang, setModeUang] = useState<ModeUang>(null);
  const [uangDipilih, setUangDipilih] = useState<number | null>(null);
  const [nominalLain, setNominalLain] = useState("");
  const [pesanTersimpan, setPesanTersimpan] = useState<string | null>(null);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false);

  const daftarKategori = useMemo(
    () => susunDaftarKategori(daftarMenu),
    [daftarMenu]
  );

  const kategoriDipakai = daftarKategori.some((k) => k.nama === kategoriAktif)
    ? kategoriAktif
    : "Semua";

  const menuTersaring = useMemo(() => {
    if (kategoriDipakai === "Semua") return daftarMenu;
    return daftarMenu.filter((item) => item.kategori === kategoriDipakai);
  }, [daftarMenu, kategoriDipakai]);

  const jumlahPerMenu = useMemo(() => {
    const peta: Record<string, number> = {};
    for (const item of pesanan) {
      peta[item.id] = item.jumlah;
    }
    return peta;
  }, [pesanan]);

  function resetPembayaran() {
    setModeUang(null);
    setUangDipilih(null);
    setNominalLain("");
  }

  function tambahMenu(menu: Produk) {
    if (menu.stok <= 0) return;
    setPesanTersimpan(null);
    setPesanError(null);
    setPesanan((sebelumnya) => {
      const indeks = sebelumnya.findIndex((item) => item.id === menu.id);
      if (indeks === -1) {
        return [
          ...sebelumnya,
          {
            id: menu.id,
            nama: menu.nama,
            harga: menu.harga,
            hpp: menu.hpp,
            stok: menu.stok,
            ilustrasi: jenisMenuAman(menu.ilustrasi),
            jumlah: 1,
          },
        ];
      }
      const saatIni = sebelumnya[indeks];
      if (saatIni.jumlah >= menu.stok) return sebelumnya;
      return sebelumnya.map((item, i) =>
        i === indeks ? { ...item, jumlah: item.jumlah + 1 } : item
      );
    });
  }

  function ubahJumlah(idMenu: string, jumlahBaru: number) {
    setPesanError(null);
    setPesanan((sebelumnya) => {
      const hasil =
        jumlahBaru <= 0
          ? sebelumnya.filter((item) => item.id !== idMenu)
          : sebelumnya.map((item) =>
              item.id === idMenu
                ? { ...item, jumlah: Math.min(jumlahBaru, item.stok) }
                : item
            );
      if (hasil.length === 0) {
        resetPembayaran();
      }
      return hasil;
    });
  }

  function pilihChipUang(pilihan: "pas" | number) {
    setPesanError(null);
    setNominalLain("");
    if (pilihan === "pas") {
      setModeUang("pas");
      setUangDipilih(null);
    } else {
      setModeUang("nominal");
      setUangDipilih(pilihan);
    }
  }

  function ubahNominalLain(nilai: string) {
    setPesanError(null);
    setNominalLain(nilai);
    if (nilai === "") {
      setModeUang(null);
      setUangDipilih(null);
    } else {
      setModeUang("lain");
      setUangDipilih(null);
    }
  }

  async function simpanTransaksi(uangDiterima: number) {
    if (pesanan.length === 0 || sedangMenyimpan) return;
    setPesanError(null);
    setSedangMenyimpan(true);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("simpan_transaksi", {
        p_jenis: jenisPesanan,
        p_nama_pembeli: namaPembeli.trim() || null,
        p_uang_diterima: uangDiterima,
        p_items: pesanan.map((item) => ({
          product_id: item.id,
          jumlah: item.jumlah,
        })),
      });

      if (error) {
        setPesanError(error.message || "Gagal menyimpan transaksi. Coba lagi.");
        return;
      }

      const hasil = Array.isArray(data) ? data[0] : data;
      const nomorTersimpan =
        typeof hasil?.nomor === "number" ? hasil.nomor : nomorTransaksi;
      const nomorTigaDigit = String(nomorTersimpan).padStart(3, "0");

      setPesanTersimpan(`Transaksi #${nomorTigaDigit} tersimpan.`);
      setPesanan([]);
      setJenisPesanan("Makan di sini");
      setNamaPembeli("");
      resetPembayaran();
      setNomorTransaksi(nomorTersimpan + 1);

      const { data: menuTerbaru } = await supabase
        .from("products")
        .select("id, nama, kategori, harga, hpp, stok, ilustrasi, dibuat_pada")
        .order("dibuat_pada", { ascending: true });

      if (menuTerbaru) {
        setDaftarMenu(menuTerbaru as Produk[]);
      }

      router.refresh();
    } catch {
      setPesanError("Gagal menyimpan transaksi. Coba lagi.");
    } finally {
      setSedangMenyimpan(false);
    }
  }

  if (daftarMenu.length === 0) {
    return (
      <main className="px-4 pt-3 pb-8 sm:px-8">
        <div className="relative flex flex-col items-start gap-4 overflow-hidden rounded-panel bg-white p-7">
          <KategoriArt
            jenis="semua"
            className="pointer-events-none absolute -right-10 -bottom-12 size-56 text-garis-muda"
          />
          <h1 className="relative text-[22px] font-bold">
            Belum ada menu di tokomu.
          </h1>
          <p className="relative max-w-[460px] text-base text-tinta-2">
            Tambah menu dulu di halaman Produk.
          </p>
          <Link
            href="/produk"
            className="relative inline-flex min-h-11 items-center rounded-full border-[1.5px] border-hijau px-[18px] text-[15px] font-semibold text-hijau transition-colors duration-150 hover:bg-krem"
          >
            Ke halaman Produk
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex flex-wrap items-start gap-6 px-4 pt-3 pb-8 sm:px-8">
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">
        <section
          aria-label="Kategori menu"
          className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3.5"
        >
          {daftarKategori.map((kategori) => (
            <KartuKategori
              key={kategori.nama}
              nama={kategori.nama}
              jumlahMenu={kategori.jumlahMenu}
              status={kategori.status}
              aktif={kategoriDipakai === kategori.nama}
              onClick={() => setKategoriAktif(kategori.nama)}
            />
          ))}
        </section>

        <section
          aria-label="Daftar menu"
          className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3.5"
        >
          {menuTersaring.map((menu) => (
            <KartuMenu
              key={menu.id}
              menu={{ ...menu, ilustrasi: jenisMenuAman(menu.ilustrasi) }}
              jumlah={jumlahPerMenu[menu.id] ?? 0}
              onTambah={() => tambahMenu(menu)}
            />
          ))}
        </section>
      </div>

      <PanelStruk
        nomorTransaksi={nomorTransaksi}
        jenisPesanan={jenisPesanan}
        onUbahJenis={setJenisPesanan}
        namaPembeli={namaPembeli}
        onUbahNamaPembeli={setNamaPembeli}
        items={pesanan}
        onUbahJumlah={ubahJumlah}
        modeUang={modeUang}
        uangDipilih={uangDipilih}
        nominalLain={nominalLain}
        onPilihChipUang={pilihChipUang}
        onUbahNominalLain={ubahNominalLain}
        pesanTersimpan={pesanTersimpan}
        pesanError={pesanError}
        sedangMenyimpan={sedangMenyimpan}
        onSimpanTransaksi={simpanTransaksi}
      />
    </main>
  );
}
