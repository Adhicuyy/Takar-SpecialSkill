// Semua rumus Takar. Fungsi murni: tanpa tampilan, tanpa database.
// Sumber rumus: PRD.md. Komponen tidak boleh menulis rumus sendiri,
// selalu panggil fungsi di file ini (AGENTS.md aturan 5).

// ---------- Satuan ----------

export type Satuan = "gram" | "kg" | "ml" | "liter" | "pcs";
export const DAFTAR_SATUAN: Satuan[] = ["gram", "kg", "ml", "liter", "pcs"];

const KE_DASAR: Record<Satuan, { dasar: "gram" | "ml" | "pcs"; kali: number }> = {
  gram: { dasar: "gram", kali: 1 },
  kg: { dasar: "gram", kali: 1000 },
  ml: { dasar: "ml", kali: 1 },
  liter: { dasar: "ml", kali: 1000 },
  pcs: { dasar: "pcs", kali: 1 },
};

/** Dua satuan bisa dibandingkan kalau jenisnya sama (berat, volume, atau pcs). */
export function satuanCocok(a: Satuan, b: Satuan): boolean {
  return KE_DASAR[a].dasar === KE_DASAR[b].dasar;
}

function angka(n: number | null | undefined): number {
  return typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0;
}

// ---------- HPP (free class dan Camp 3) ----------

export type Bahan = {
  nama: string;
  harga_beli: number;
  jumlah_beli: number;
  satuan_beli: Satuan;
  dipakai: number;
  satuan_pakai: Satuan;
};

/** Isi kolom products.resep (Camp 3). */
export type Resep = {
  porsi: number;
  margin: number; // persen, misalnya 50
  bahan: Bahan[];
  tenaga_kerja: number;
  biaya_lain: number;
};

export const RESEP_KOSONG: Resep = { porsi: 1, margin: 50, bahan: [], tenaga_kerja: 0, biaya_lain: 0 };

/**
 * Biaya satu bahan = (harga beli ÷ jumlah beli) × jumlah dipakai, setelah satuan disamakan.
 * Mengembalikan null kalau satuan tidak cocok (misalnya kg dengan ml),
 * supaya tampilan bisa menulis pesan error, bukan angka salah.
 */
export function biayaBahan(b: Bahan): number | null {
  if (!satuanCocok(b.satuan_beli, b.satuan_pakai)) return null;
  const beli = angka(b.jumlah_beli) * KE_DASAR[b.satuan_beli].kali;
  const pakai = angka(b.dipakai) * KE_DASAR[b.satuan_pakai].kali;
  if (beli === 0) return 0;
  return (angka(b.harga_beli) / beli) * pakai;
}

/** Jumlah biaya semua bahan. Bahan dengan satuan tidak cocok dihitung 0. */
export function totalBahan(bahan: Bahan[]): number {
  return bahan.reduce((s, b) => s + (biayaBahan(b) ?? 0), 0);
}

/** Total produksi = total biaya bahan + tenaga kerja + biaya lain. */
export function totalProduksi(r: Resep): number {
  return totalBahan(r.bahan) + angka(r.tenaga_kerja) + angka(r.biaya_lain);
}

/** HPP per porsi = total produksi ÷ porsi. Porsi kosong atau 0 menghasilkan 0. */
export function hppPerPorsi(r: Resep): number {
  const porsi = angka(r.porsi);
  return porsi === 0 ? 0 : totalProduksi(r) / porsi;
}

/**
 * Harga jual disarankan = HPP ÷ (1 − margin%), dibulatkan ke atas ke kelipatan Rp500.
 * Margin dihitung dari harga jual, bukan markup dari HPP.
 */
export function hargaJualDisarankan(hpp: number, marginPersen: number): number {
  const m = Math.min(Math.max(angka(marginPersen), 0), 95) / 100;
  if (angka(hpp) === 0) return 0;
  return Math.ceil(hpp / (1 - m) / 500) * 500;
}

/** Laba per porsi = harga jual − HPP per porsi. */
export function labaPerPorsi(hargaJual: number, hpp: number): number {
  return angka(hargaJual) - angka(hpp);
}

/** Margin (%) = (harga − HPP) ÷ harga × 100, dibulatkan. null kalau HPP belum diisi. */
export function marginPersen(harga: number, hpp: number | null): number | null {
  if (hpp === null || hpp === undefined || angka(harga) === 0) return null;
  return Math.round(((harga - hpp) / harga) * 100);
}

/** Margin di bawah 30% diberi tanda peringatan (DESIGN.md bagian 9.4). */
export const BATAS_MARGIN_RENDAH = 30;
export function marginRendah(margin: number | null): boolean {
  return margin !== null && margin < BATAS_MARGIN_RENDAH;
}

// ---------- Kasir (Camp 1 dan 2) ----------

export type ItemStruk = { harga: number; hpp: number | null; jumlah: number };

/** Total struk = jumlah harga × jumlah. */
export function totalStruk(items: ItemStruk[]): number {
  return items.reduce((s, i) => s + angka(i.harga) * angka(i.jumlah), 0);
}

/** Total HPP struk. Menu tanpa HPP dihitung 0. */
export function totalHppStruk(items: ItemStruk[]): number {
  return items.reduce((s, i) => s + angka(i.hpp) * angka(i.jumlah), 0);
}

/** Perkiraan laba = total − total HPP. */
export function perkiraanLaba(items: ItemStruk[]): number {
  return totalStruk(items) - totalHppStruk(items);
}

/** Kembalian = uang diterima − total. null kalau uangnya kurang. */
export function kembalian(uangDiterima: number, total: number): number | null {
  const sisa = angka(uangDiterima) - angka(total);
  return sisa < 0 ? null : sisa;
}

/**
 * Pilihan uang diterima di panel struk: uang pas, lalu pembulatan ke atas
 * ke Rp10.000 dan ke Rp50.000 terdekat (tanpa duplikat).
 * Contoh: total 63.000 -> [63.000, 70.000, 100.000].
 */
export function pilihanUang(total: number): number[] {
  const t = angka(total);
  if (t === 0) return [];
  const hasil = [t, Math.ceil(t / 10000) * 10000, Math.ceil(t / 50000) * 50000];
  return hasil.filter((n, i) => hasil.indexOf(n) === i);
}

/** Stok ≤ 5 dianggap sedikit (badge "Sisa n" dan label "Perlu restok"). */
export const BATAS_STOK_SEDIKIT = 5;
export function stokSedikit(stok: number): boolean {
  return stok <= BATAS_STOK_SEDIKIT;
}

// ---------- Laporan (Camp 3) ----------

/** Laba kotor = omzet − HPP terjual. */
export function labaKotor(omzet: number, hppTerjual: number): number {
  return angka(omzet) - angka(hppTerjual);
}
