import { KategoriArt, type JenisKategori } from "@/components/ilustrasi/KategoriArt";

export type StatusKategori = "Semua menu" | "Tersedia" | "Perlu restok";

const PETA_JENIS_KATEGORI: Record<string, JenisKategori> = {
  semua: "semua",
  kopi: "kopi",
  "non-kopi": "non-kopi",
  makanan: "makanan",
};

/** Memetakan nama kategori ke jenis ilustrasi KategoriArt (PRD C1.2). */
export function jenisKategoriArt(nama: string): JenisKategori {
  return PETA_JENIS_KATEGORI[nama.toLowerCase()] ?? "semua";
}

export type KartuKategoriProps = {
  nama: string;
  jumlahMenu: number;
  status: StatusKategori;
  aktif: boolean;
  onClick: () => void;
};

/** Kartu besar berilustrasi untuk filter kategori di halaman Kasir (DESIGN.md 6.5). */
export function KartuKategori({
  nama,
  jumlahMenu,
  status,
  aktif,
  onClick,
}: KartuKategoriProps) {
  const jenis = jenisKategoriArt(nama);
  const perluRestok = status === "Perlu restok";

  const kelasStatus = perluRestok
    ? "border-merah-terang bg-merah-terang text-white"
    : aktif
      ? "border-white"
      : "border-tinta";

  return (
    <button
      type="button"
      aria-pressed={aktif}
      onClick={onClick}
      className={`relative flex min-h-[156px] flex-col items-start justify-between gap-[22px] overflow-hidden rounded-kartu border-[1.5px] px-5 py-[18px] text-left transition-colors duration-150 ${
        aktif ? "border-hijau bg-hijau text-white" : "border-white bg-white text-tinta"
      }`}
    >
      <KategoriArt
        jenis={jenis}
        className={`pointer-events-none absolute -right-7 -bottom-10 size-[150px] ${
          aktif ? "text-hijau-motif" : "text-garis-muda"
        }`}
      />
      <span
        className={`relative rounded-full border-[1.5px] px-3.5 py-1.5 text-[13px] font-semibold ${kelasStatus}`}
      >
        {status}
      </span>
      <span className="relative flex flex-col gap-0.5">
        <span className="text-[28px] font-bold leading-tight">{nama}</span>
        <span className="text-[15px] opacity-85">{jumlahMenu} menu</span>
      </span>
    </button>
  );
}
