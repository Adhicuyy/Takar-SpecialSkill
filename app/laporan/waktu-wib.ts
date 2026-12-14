// Utilitas batas hari zona waktu Asia/Jakarta (WIB, UTC+7 tetap tanpa DST).
// Sumber aturan: PRD.md bagian C3.4.

const OFFSET_WIB_MS = 7 * 60 * 60 * 1000;

const NAMA_HARI_SINGKAT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

/** Mengambil timestamp saat ini di sisi server untuk batas query laporan. */
export function waktuSekarangServerMs(): number {
  return Date.now();
}

/** Mengembalikan komponen tanggal kalender WIB (YYYY, MM 0-11, DD) untuk timestamp ms. */
function komponenWib(ms: number) {
  const geser = new Date(ms + OFFSET_WIB_MS);
  return {
    tahun: geser.getUTCFullYear(),
    bulan: geser.getUTCMonth(),
    tanggal: geser.getUTCDate(),
    hariMinggu: geser.getUTCDay(),
  };
}

/** Kunci hari kalender WIB berbentuk "YYYY-MM-DD" untuk pengelompokan harian. */
export function kunciTanggalWib(ms: number): string {
  const { tahun, bulan, tanggal } = komponenWib(ms);
  const b = String(bulan + 1).padStart(2, "0");
  const t = String(tanggal).padStart(2, "0");
  return `${tahun}-${b}-${t}`;
}

/**
 * Mengembalikan epoch ms untuk pukul 00:00:00.000 WIB dari `jumlahHari - 1` hari
 * sebelum hari ini (WIB).
 * - jumlahHari = 1  -> mulai 00.00 WIB hari ini ("Hari ini")
 * - jumlahHari = 7  -> hari ini + 6 hari sebelumnya ("7 hari")
 * - jumlahHari = 30 -> hari ini + 29 hari sebelumnya ("30 hari")
 */
export function awalRentangWibMs(
  jumlahHari: 1 | 7 | 30,
  referensiMs: number = Date.now()
): number {
  const { tahun, bulan, tanggal } = komponenWib(referensiMs);
  return Date.UTC(tahun, bulan, tanggal - (jumlahHari - 1)) - OFFSET_WIB_MS;
}

export type SlotHariWib = {
  kunci: string;
  label: string;
  adalahHariIni: boolean;
};

/** Menyusun 7 slot hari kalender WIB berurutan dari 6 hari lalu sampai Hari ini. */
export function susunTujuhHariWib(referensiMs: number): SlotHariWib[] {
  const { tahun, bulan, tanggal } = komponenWib(referensiMs);
  const hasil: SlotHariWib[] = [];

  for (let mundur = 6; mundur >= 0; mundur--) {
    const awalHariUtc = Date.UTC(tahun, bulan, tanggal - mundur) - OFFSET_WIB_MS;
    const info = komponenWib(awalHariUtc);
    const adalahHariIni = mundur === 0;
    hasil.push({
      kunci: kunciTanggalWib(awalHariUtc),
      label: adalahHariIni ? "Hari ini" : NAMA_HARI_SINGKAT[info.hariMinggu],
      adalahHariIni,
    });
  }

  return hasil;
}
