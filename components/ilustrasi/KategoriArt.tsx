// Ilustrasi garis untuk kartu kategori dan panel hijau. Sumber: DESIGN.md bagian 7.
// Warna garis diatur dari className, misalnya "text-hijau-motif" atau "text-garis-muda".
export type JenisKategori = "semua" | "kopi" | "non-kopi" | "makanan";

export function KategoriArt({ jenis, className }: { jenis: JenisKategori; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 160"
      fill="none"
      stroke="currentColor"
      strokeWidth="9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {jenis === "semua" && (
        <>
          <path d="M30 52h92v38a46 46 0 0 1-92 0z" />
          <path d="M122 62h10a16 16 0 0 1 0 32h-12" />
          <path d="M58 18c0 10 10 10 10 20M86 18c0 10 10 10 10 20" />
        </>
      )}
      {jenis === "kopi" && (
        <>
          <ellipse cx="80" cy="80" rx="48" ry="66" transform="rotate(-30 80 80)" />
          <path d="M50 36C96 58 60 104 110 126" />
        </>
      )}
      {jenis === "non-kopi" && (
        <>
          <path d="M28 132C28 62 76 26 136 24C136 86 98 132 28 132Z" />
          <path d="M30 130L116 46" />
          <path d="M70 90L66 62M92 68L88 46M70 90L98 94M92 68L118 70" />
        </>
      )}
      {jenis === "makanan" && (
        <>
          <circle cx="80" cy="80" r="58" />
          <circle cx="80" cy="80" r="18" />
          <path d="M56 44l8 6M104 50l-6 8M118 88l-10 2M60 118l6-8M94 116l-2-10M42 84l10-2" />
        </>
      )}
    </svg>
  );
}
