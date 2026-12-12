// Data toko dan menu contoh Takar.
// Camp 1: Kasir membaca menu dari file ini.
// Camp 2: tombol "Isi dengan menu contoh" di halaman Produk memindahkan isi
// file ini ke tabel products. Setelah itu Kasir membaca dari database.
//
// Ganti isinya dengan usahamu sendiri. Aturan:
// - harga, hpp, dan stok berupa angka bulat rupiah tanpa titik (20000, bukan 20.000)
// - ilustrasi wajib salah satu dari 10 pilihan di DESIGN.md bagian 7
// - kategori boleh apa saja, tulis dengan huruf kapital di awal ("Kopi", "Makanan")

import type { JenisMenu } from "@/components/ilustrasi/MenuArt";

export type MenuContoh = {
  nama: string;
  kategori: string;
  harga: number;
  hpp: number | null; // perkiraan modal per porsi, boleh null kalau belum tahu
  stok: number;
  ilustrasi: JenisMenu;
};

export const TOKO = "Kopi Tepi Jalan";
export const PEMILIK = "Sri Wahyuni";

export const MENU: MenuContoh[] = [
  { nama: "Es Kopi Susu Gula Aren", kategori: "Kopi", harga: 20000, hpp: 10000, stok: 22, ilustrasi: "kopi-susu" },
  { nama: "Kopi Hitam", kategori: "Kopi", harga: 12000, hpp: 4500, stok: 30, ilustrasi: "kopi-hitam" },
  { nama: "Americano", kategori: "Kopi", harga: 18000, hpp: 6000, stok: 26, ilustrasi: "americano" },
  { nama: "Matcha Latte", kategori: "Non-kopi", harga: 25000, hpp: 11000, stok: 12, ilustrasi: "matcha" },
  { nama: "Cokelat Es", kategori: "Non-kopi", harga: 22000, hpp: 9000, stok: 15, ilustrasi: "cokelat" },
  { nama: "Es Teh Manis", kategori: "Non-kopi", harga: 8000, hpp: 2500, stok: 40, ilustrasi: "teh" },
  { nama: "Air Mineral", kategori: "Non-kopi", harga: 5000, hpp: 3800, stok: 24, ilustrasi: "air" },
  { nama: "Roti Bakar Cokelat", kategori: "Makanan", harga: 18000, hpp: 7000, stok: 4, ilustrasi: "roti" },
  { nama: "Pisang Goreng", kategori: "Makanan", harga: 15000, hpp: 5500, stok: 18, ilustrasi: "pisang" },
  { nama: "Kentang Goreng", kategori: "Makanan", harga: 20000, hpp: 8000, stok: 14, ilustrasi: "kentang" },
];
