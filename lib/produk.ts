import {
  DAFTAR_ILUSTRASI,
  type JenisMenu,
} from "@/components/ilustrasi/MenuArt";
import type { Resep } from "@/lib/hitung";

export type Produk = {
  id: string;
  nama: string;
  kategori: string;
  harga: number;
  hpp: number | null;
  stok: number;
  ilustrasi: JenisMenu;
  dibuat_pada: string;
  resep?: Resep | null;
};

const DAFTAR_JENIS_VALID = new Set<string>(
  DAFTAR_ILUSTRASI.map((item) => item.jenis)
);

export function jenisMenuAman(ilustrasi: string): JenisMenu {
  return DAFTAR_JENIS_VALID.has(ilustrasi)
    ? (ilustrasi as JenisMenu)
    : "kopi-susu";
}
