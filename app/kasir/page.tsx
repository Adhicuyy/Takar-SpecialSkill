"use client";

import { useMemo, useState } from "react";
import { KartuKategori, type StatusKategori } from "@/components/ui/KartuKategori";
import { KartuMenu } from "@/components/ui/KartuMenu";
import {
  PanelStruk,
  type ItemPesanan,
  type JenisPesanan,
  type ModeUang,
} from "@/components/ui/PanelStruk";
import { MENU, type MenuContoh } from "@/lib/data-contoh";
import { stokSedikit } from "@/lib/hitung";

type InfoKategori = {
  nama: string;
  jumlahMenu: number;
  status: StatusKategori;
};

function susunDaftarKategori(daftarMenu: MenuContoh[]): InfoKategori[] {
  const perKategori = new Map<string, MenuContoh[]>();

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

export default function KasirPage() {
  const [kategoriAktif, setKategoriAktif] = useState("Semua");
  const [pesanan, setPesanan] = useState<ItemPesanan[]>([]);
  const [nomorTransaksi, setNomorTransaksi] = useState(1);
  const [jenisPesanan, setJenisPesanan] =
    useState<JenisPesanan>("Makan di sini");
  const [namaPembeli, setNamaPembeli] = useState("");
  const [modeUang, setModeUang] = useState<ModeUang>(null);
  const [uangDipilih, setUangDipilih] = useState<number | null>(null);
  const [nominalLain, setNominalLain] = useState("");
  const [pesanTersimpan, setPesanTersimpan] = useState<string | null>(null);

  const daftarKategori = useMemo(() => susunDaftarKategori(MENU), []);

  const menuTersaring = useMemo(() => {
    if (kategoriAktif === "Semua") return MENU;
    return MENU.filter((item) => item.kategori === kategoriAktif);
  }, [kategoriAktif]);

  const jumlahPerMenu = useMemo(() => {
    const peta: Record<string, number> = {};
    for (const item of pesanan) {
      peta[item.nama] = item.jumlah;
    }
    return peta;
  }, [pesanan]);

  function resetPembayaran() {
    setModeUang(null);
    setUangDipilih(null);
    setNominalLain("");
  }

  function tambahMenu(menu: MenuContoh) {
    if (menu.stok <= 0) return;
    setPesanTersimpan(null);
    setPesanan((sebelumnya) => {
      const indeks = sebelumnya.findIndex((item) => item.nama === menu.nama);
      if (indeks === -1) {
        return [
          ...sebelumnya,
          {
            nama: menu.nama,
            harga: menu.harga,
            hpp: menu.hpp,
            stok: menu.stok,
            ilustrasi: menu.ilustrasi,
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

  function ubahJumlah(namaMenu: string, jumlahBaru: number) {
    setPesanan((sebelumnya) => {
      const hasil =
        jumlahBaru <= 0
          ? sebelumnya.filter((item) => item.nama !== namaMenu)
          : sebelumnya.map((item) =>
              item.nama === namaMenu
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
    setNominalLain(nilai);
    if (nilai === "") {
      setModeUang(null);
      setUangDipilih(null);
    } else {
      setModeUang("lain");
      setUangDipilih(null);
    }
  }

  function simpanTransaksi() {
    if (pesanan.length === 0) return;
    const nomorTigaDigit = String(nomorTransaksi).padStart(3, "0");
    setPesanTersimpan(`Transaksi #${nomorTigaDigit} tersimpan.`);
    setPesanan([]);
    setJenisPesanan("Makan di sini");
    setNamaPembeli("");
    resetPembayaran();
    setNomorTransaksi((n) => n + 1);
  }

  return (
    <main className="flex flex-wrap items-start gap-6 px-4 pt-6 pb-8 sm:px-8">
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
              aktif={kategoriAktif === kategori.nama}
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
              key={menu.nama}
              menu={menu}
              jumlah={jumlahPerMenu[menu.nama] ?? 0}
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
        onSimpanTransaksi={simpanTransaksi}
      />
    </main>
  );
}
