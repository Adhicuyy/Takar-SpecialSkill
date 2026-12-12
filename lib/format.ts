// Format angka untuk UI Takar. Sumber: DESIGN.md bagian 8.

/** 20000 -> "Rp20.000" */
export function rupiah(n: number): string {
  return "Rp" + Math.round(n).toLocaleString("id-ID");
}

/** Date -> "Sabtu, 14 November" */
export function tanggalPanjang(d: Date = new Date()): string {
  return d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" });
}

/** Date -> "14.32" */
export function jam(d: Date): string {
  return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}
