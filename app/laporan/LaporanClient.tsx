"use client";

import { useMemo, useState } from "react";
import { KategoriArt } from "@/components/ilustrasi/KategoriArt";
import { jam, rupiah } from "@/lib/format";
import { labaKotor } from "@/lib/hitung";
import {
  awalRentangWibMs,
  kunciTanggalWib,
  susunTujuhHariWib,
} from "./waktu-wib";

export type TransaksiLaporan = {
  id: string;
  nomor: number;
  jenis: string;
  nama_pembeli: string | null;
  total: number;
  total_hpp: number;
  dibuat_pada: string;
};

export type ItemTransaksiLaporan = {
  transaction_id: string;
  nama: string;
  harga: number;
  hpp: number;
  jumlah: number;
};

type PilihanRentang = "Hari ini" | "7 hari" | "30 hari";

const DAFTAR_RENTANG: { label: PilihanRentang; hari: 1 | 7 | 30 }[] = [
  { label: "Hari ini", hari: 1 },
  { label: "7 hari", hari: 7 },
  { label: "30 hari", hari: 30 },
];

export type LaporanClientProps = {
  transaksi: TransaksiLaporan[];
  items: ItemTransaksiLaporan[];
  referensiSekarangMs: number;
};

export function LaporanClient({
  transaksi,
  items,
  referensiSekarangMs,
}: LaporanClientProps) {
  const [rentang, setRentang] = useState<PilihanRentang>("Hari ini");

  const jumlahHariAktif =
    DAFTAR_RENTANG.find((r) => r.label === rentang)?.hari ?? 1;

  const batasAwalMs = useMemo(
    () => awalRentangWibMs(jumlahHariAktif, referensiSekarangMs),
    [jumlahHariAktif, referensiSekarangMs]
  );

  // Transaksi dalam rentang terpilih (sudah terurut terbaru dari server).
  const transaksiRentang = useMemo(
    () =>
      transaksi.filter(
        (tx) => new Date(tx.dibuat_pada).getTime() >= batasAwalMs
      ),
    [transaksi, batasAwalMs]
  );

  const ringkasan = useMemo(() => {
    let omzet = 0;
    let hppTerjual = 0;
    for (const tx of transaksiRentang) {
      omzet += tx.total;
      hppTerjual += tx.total_hpp;
    }
    return {
      omzet,
      hppTerjual,
      laba: labaKotor(omzet, hppTerjual),
    };
  }, [transaksiRentang]);

  // Grafik batang omzet selalu 7 hari terakhir (WIB), tidak mengikuti pilihan rentang (PRD C3.4).
  const grafikTujuhHari = useMemo(() => {
    const slotHari = susunTujuhHariWib(referensiSekarangMs);
    const batas7HariMs = awalRentangWibMs(7, referensiSekarangMs);
    const omzetPerHari = new Map<string, number>();

    for (const slot of slotHari) {
      omzetPerHari.set(slot.kunci, 0);
    }

    for (const tx of transaksi) {
      const waktuMs = new Date(tx.dibuat_pada).getTime();
      if (waktuMs < batas7HariMs) continue;
      const kunci = kunciTanggalWib(waktuMs);
      if (omzetPerHari.has(kunci)) {
        omzetPerHari.set(kunci, (omzetPerHari.get(kunci) ?? 0) + tx.total);
      }
    }

    const batang = slotHari.map((slot) => ({
      ...slot,
      omzet: omzetPerHari.get(slot.kunci) ?? 0,
    }));

    const maksimum = batang.reduce(
      (maks, b) => (b.omzet > maks ? b.omzet : maks),
      0
    );

    return { batang, maksimum };
  }, [transaksi, referensiSekarangMs]);

  // Laba per menu dalam rentang terpilih: 5 teratas (PRD C3.4).
  const labaPerMenu = useMemo(() => {
    const setIdRentang = new Set(transaksiRentang.map((tx) => tx.id));
    const grup = new Map<
      string,
      { nama: string; omzet: number; hpp: number; terjual: number }
    >();

    for (const item of items) {
      if (!setIdRentang.has(item.transaction_id)) continue;
      const omzetBaris = item.harga * item.jumlah;
      const hppBaris = item.hpp * item.jumlah;
      const ada = grup.get(item.nama);
      if (ada) {
        ada.omzet += omzetBaris;
        ada.hpp += hppBaris;
        ada.terjual += item.jumlah;
      } else {
        grup.set(item.nama, {
          nama: item.nama,
          omzet: omzetBaris,
          hpp: hppBaris,
          terjual: item.jumlah,
        });
      }
    }

    const terurut = Array.from(grup.values())
      .map((g) => ({
        nama: g.nama,
        terjual: g.terjual,
        laba: labaKotor(g.omzet, g.hpp),
      }))
      .sort((a, b) => b.laba - a.laba)
      .slice(0, 5);

    const labaMaks = terurut.reduce(
      (maks, m) => (m.laba > maks ? m.laba : maks),
      0
    );

    return { daftar: terurut, labaMaks };
  }, [items, transaksiRentang]);

  const limaTransaksiTerakhir = useMemo(
    () => transaksiRentang.slice(0, 5),
    [transaksiRentang]
  );

  return (
    <main className="flex flex-col gap-6 px-4 pt-3 pb-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[32px] leading-tight font-extrabold tracking-[-0.5px] sm:text-[40px]">
          Laporan
        </h1>

        <div
          role="group"
          aria-label="Rentang waktu laporan"
          className="flex rounded-full bg-white p-[5px]"
        >
          {DAFTAR_RENTANG.map((opsi) => {
            const aktif = rentang === opsi.label;
            return (
              <button
                key={opsi.label}
                type="button"
                aria-pressed={aktif}
                onClick={() => setRentang(opsi.label)}
                className={`min-h-11 rounded-full px-5 text-[15px] font-semibold transition-colors duration-150 ${
                  aktif
                    ? "bg-tinta text-white"
                    : "text-tinta hover:bg-krem"
                }`}
              >
                {opsi.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Hero panel hijau rumus Omzet - HPP terjual = Laba kotor (DESIGN.md 9.6) */}
      <section
        aria-label="Ringkasan laba kotor"
        className="relative flex flex-col gap-4 overflow-hidden rounded-panel bg-hijau p-7 text-white"
      >
        <KategoriArt
          jenis="semua"
          className="pointer-events-none absolute -top-20 -right-20 size-60 text-hijau-motif"
        />

        <div className="relative flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
          <div className="flex flex-1 flex-col gap-1.5 rounded-[22px] bg-hijau-tua p-5">
            <span className="text-sm text-mint">Omzet</span>
            <span className="text-[32px] leading-none font-extrabold tracking-[-1px] tabular-nums sm:text-[44px]">
              {rupiah(ringkasan.omzet)}
            </span>
          </div>

          <span
            aria-hidden
            className="grid size-14 shrink-0 place-items-center self-center rounded-full bg-hijau-tua text-2xl font-extrabold"
          >
            −
          </span>

          <div className="flex flex-1 flex-col gap-1.5 rounded-[22px] bg-hijau-tua p-5">
            <span className="text-sm text-mint">HPP terjual</span>
            <span className="text-[32px] leading-none font-extrabold tracking-[-1px] tabular-nums sm:text-[44px]">
              {rupiah(ringkasan.hppTerjual)}
            </span>
          </div>

          <span
            aria-hidden
            className="grid size-14 shrink-0 place-items-center self-center rounded-full bg-hijau-tua text-2xl font-extrabold"
          >
            =
          </span>

          <div className="flex flex-1 flex-col gap-1.5 rounded-[24px] bg-mustard p-5 text-tinta">
            <span className="text-[15px] font-semibold">Laba kotor</span>
            <span className="text-[32px] leading-none font-extrabold tracking-[-1px] tabular-nums sm:text-[44px]">
              {rupiah(ringkasan.laba)}
            </span>
          </div>
        </div>

        <div className="relative flex flex-wrap items-center justify-between gap-2 text-sm text-mint">
          <p>Belum dikurangi sewa, gaji, dan biaya tetap lain.</p>
          {transaksiRentang.length === 0 && (
            <p className="font-semibold text-white">
              Belum ada transaksi di rentang ini.
            </p>
          )}
        </div>
      </section>

      {/* Dua panel putih berdampingan: Grafik batang 7 hari & Laba per menu */}
      <div className="flex flex-wrap items-stretch gap-6">
        <section
          aria-label="Grafik omzet 7 hari terakhir"
          className="flex min-w-0 flex-1 basis-[420px] flex-col justify-between gap-4 rounded-panel bg-white p-7"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-[22px] font-bold">Omzet 7 hari terakhir</h2>
            <span className="text-sm text-abu">WIB</span>
          </div>

          <div className="overflow-x-auto">
            <div className="flex min-w-[500px] items-end gap-3 px-2 pt-2 pb-1">
              {grafikTujuhHari.batang.map((hari) => {
                const tinggiPx =
                  grafikTujuhHari.maksimum > 0
                    ? Math.round(
                        (hari.omzet / grafikTujuhHari.maksimum) * 200
                      )
                    : 0;
                const tinggiTampil =
                  hari.omzet > 0 ? Math.max(tinggiPx, 8) : 4;

                return (
                  <div
                    key={hari.kunci}
                    className="flex flex-1 flex-col items-center gap-2"
                  >
                    <div className="flex h-[250px] w-full flex-col items-center justify-end gap-2">
                      {hari.adalahHariIni ? (
                        <span className="rounded-full bg-mustard px-2.5 py-1 text-[13px] font-semibold whitespace-nowrap text-tinta tabular-nums">
                          {rupiah(hari.omzet)}
                        </span>
                      ) : (
                        <span className="text-[13px] font-bold whitespace-nowrap text-abu tabular-nums">
                          {rupiah(hari.omzet)}
                        </span>
                      )}

                      <div
                        style={{ height: `${tinggiTampil}px` }}
                        className={`w-full max-w-[52px] rounded-2xl transition-colors duration-150 ${
                          hari.adalahHariIni ? "bg-hijau" : "bg-hijau-pudar"
                        }`}
                      />
                    </div>

                    <span
                      className={`text-sm whitespace-nowrap ${
                        hari.adalahHariIni
                          ? "font-bold text-tinta"
                          : "text-abu"
                      }`}
                    >
                      {hari.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section
          aria-label="Laba per menu"
          className="flex min-w-0 flex-1 basis-[360px] flex-col gap-5 rounded-panel bg-white p-7"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-[22px] font-bold">Laba per menu</h2>
            <span className="text-sm text-abu">5 teratas · {rentang}</span>
          </div>

          {labaPerMenu.daftar.length === 0 ? (
            <p className="py-8 text-base text-abu">
              Belum ada transaksi di rentang ini.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {labaPerMenu.daftar.map((item, indeks) => {
                const persenLebar =
                  labaPerMenu.labaMaks > 0 && item.laba > 0
                    ? Math.max(
                        Math.round((item.laba / labaPerMenu.labaMaks) * 100),
                        6
                      )
                    : 0;

                return (
                  <div key={item.nama} className="flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="flex min-w-0 items-baseline gap-2">
                        <span className="truncate text-base font-bold">
                          {item.nama}
                        </span>
                        <span className="shrink-0 text-sm text-abu tabular-nums">
                          {item.terjual} porsi
                        </span>
                      </div>
                      <span className="shrink-0 text-base font-bold text-hijau tabular-nums">
                        {rupiah(item.laba)}
                      </span>
                    </div>

                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFEDE1]">
                      <div
                        style={{ width: `${persenLebar}%` }}
                        className={`h-full rounded-full ${
                          indeks === 0 ? "bg-hijau" : "bg-[#7FB08E]"
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Panel tabel 5 transaksi terakhir dalam rentang (DESIGN.md 6.10 & 9.6) */}
      <section
        aria-label="Transaksi terakhir"
        className="flex flex-col gap-4 rounded-panel bg-white p-7"
      >
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-[22px] font-bold">Transaksi terakhir</h2>
          <span className="text-sm text-abu">5 terbaru · {rentang}</span>
        </div>

        {limaTransaksiTerakhir.length === 0 ? (
          <p className="py-4 text-base text-abu">
            Belum ada transaksi di rentang ini.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-separate border-spacing-y-1.5 text-base">
              <thead>
                <tr className="text-left text-sm text-abu">
                  <th className="px-4 py-2 font-semibold">Nomor</th>
                  <th className="px-4 py-2 font-semibold">Jam</th>
                  <th className="px-4 py-2 font-semibold">Jenis</th>
                  <th className="px-4 py-2 text-right font-semibold">Total</th>
                  <th className="px-4 py-2 text-right font-semibold">Laba</th>
                </tr>
              </thead>
              <tbody>
                {limaTransaksiTerakhir.map((tx, indeks) => {
                  const nomorTigaDigit = String(tx.nomor).padStart(3, "0");
                  const labaTx = labaKotor(tx.total, tx.total_hpp);
                  const kelasBaris =
                    indeks % 2 === 0 ? "bg-baris" : "bg-white";

                  return (
                    <tr key={tx.id} className={kelasBaris}>
                      <th
                        scope="row"
                        className="rounded-l-baris px-4 py-3 text-left font-bold tabular-nums"
                      >
                        #{nomorTigaDigit}
                      </th>
                      <td
                        suppressHydrationWarning
                        className="px-4 py-3 text-tinta-2 tabular-nums"
                      >
                        {jam(new Date(tx.dibuat_pada))}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold">{tx.jenis}</span>
                        {tx.nama_pembeli && (
                          <span className="text-sm text-abu">
                            {" "}
                            · {tx.nama_pembeli}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums">
                        {rupiah(tx.total)}
                      </td>
                      <td className="rounded-r-baris px-4 py-3 text-right">
                        <span className="inline-block rounded-full bg-hijau-muda px-3 py-1.5 text-[15px] font-bold text-hijau tabular-nums">
                          {rupiah(labaTx)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
