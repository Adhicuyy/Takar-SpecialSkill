import { Minus, Plus } from "lucide-react";
import { MenuArt, type JenisMenu } from "@/components/ilustrasi/MenuArt";
import { TombolBesar } from "@/components/ui/TombolBesar";
import { rupiah } from "@/lib/format";
import {
  kembalian,
  perkiraanLaba,
  pilihanUang,
  totalStruk,
} from "@/lib/hitung";

export type JenisPesanan = "Makan di sini" | "Bawa pulang";

export type ItemPesanan = {
  id: string;
  nama: string;
  harga: number;
  hpp: number | null;
  stok: number;
  ilustrasi: JenisMenu;
  jumlah: number;
};

export type ModeUang = "pas" | "nominal" | "lain" | null;

export type PanelStrukProps = {
  nomorTransaksi: number;
  jenisPesanan: JenisPesanan;
  onUbahJenis: (jenis: JenisPesanan) => void;
  namaPembeli: string;
  onUbahNamaPembeli: (nama: string) => void;
  items: ItemPesanan[];
  onUbahJumlah: (idMenu: string, jumlahBaru: number) => void;
  modeUang: ModeUang;
  uangDipilih: number | null;
  nominalLain: string;
  onPilihChipUang: (pilihan: "pas" | number) => void;
  onUbahNominalLain: (nilai: string) => void;
  pesanTersimpan: string | null;
  pesanError?: string | null;
  sedangMenyimpan?: boolean;
  onSimpanTransaksi: (uangDiterima: number) => void;
};

const OPSI_JENIS: JenisPesanan[] = ["Makan di sini", "Bawa pulang"];

/** Panel kanan transaksi kasir (DESIGN.md 6.7). */
export function PanelStruk({
  nomorTransaksi,
  jenisPesanan,
  onUbahJenis,
  namaPembeli,
  onUbahNamaPembeli,
  items,
  onUbahJumlah,
  modeUang,
  uangDipilih,
  nominalLain,
  onPilihChipUang,
  onUbahNominalLain,
  pesanTersimpan,
  pesanError = null,
  sedangMenyimpan = false,
  onSimpanTransaksi,
}: PanelStrukProps) {
  const nomorTigaDigit = String(nomorTransaksi).padStart(3, "0");
  const totalItem = items.reduce((jumlah, item) => jumlah + item.jumlah, 0);
  const total = totalStruk(items);
  const laba = perkiraanLaba(items);
  const daftarUang = pilihanUang(total);

  let uangDiterima: number | null = null;
  if (total > 0) {
    if (modeUang === "pas") {
      uangDiterima = total;
    } else if (modeUang === "nominal" && uangDipilih !== null) {
      uangDiterima = uangDipilih;
    } else if (modeUang === "lain" && nominalLain !== "") {
      uangDiterima = Number(nominalLain);
    }
  }

  const hasilKembalian =
    uangDiterima !== null && total > 0 ? kembalian(uangDiterima, total) : null;
  const uangKurang =
    uangDiterima !== null && total > 0 && hasilKembalian === null;
  const bisaSimpan =
    !sedangMenyimpan &&
    items.length > 0 &&
    uangDiterima !== null &&
    !uangKurang;

  return (
    <aside
      aria-label="Struk transaksi"
      className="flex w-full max-w-[440px] flex-[1_1_360px] flex-col gap-[18px] rounded-panel bg-white p-[22px]"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[22px] font-bold">
          Struk transaksi{" "}
          <span className="text-abu tabular-nums">#{nomorTigaDigit}</span>
        </h2>
        <span className="rounded-full bg-hijau-muda px-3 py-1.5 text-[15px] font-bold text-hijau tabular-nums">
          {totalItem} item
        </span>
      </div>

      <div
        role="group"
        aria-label="Jenis pesanan"
        className="flex rounded-full border-[1.5px] border-hijau p-1"
      >
        {OPSI_JENIS.map((opsi) => {
          const aktif = jenisPesanan === opsi;
          return (
            <button
              key={opsi}
              type="button"
              aria-pressed={aktif}
              onClick={() => onUbahJenis(opsi)}
              className={`min-h-[46px] flex-1 rounded-full text-[15px] font-semibold transition-colors duration-150 ${
                aktif ? "bg-hijau text-white" : "text-tinta-2"
              }`}
            >
              {opsi}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="nama-pembeli" className="text-[15px] font-semibold">
          Nama pembeli (opsional)
        </label>
        <input
          id="nama-pembeli"
          type="text"
          value={namaPembeli}
          onChange={(e) => onUbahNamaPembeli(e.target.value)}
          className="h-[52px] rounded-full border-[1.5px] border-hijau bg-white px-5 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-mustard"
        />
      </div>

      <div className="flex min-h-[120px] flex-col gap-2.5 rounded-[24px] border-[1.5px] border-hijau p-2.5">
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 py-4 text-center">
            {pesanTersimpan && (
              <p className="rounded-full bg-hijau-muda px-3.5 py-1.5 text-[15px] font-bold text-hijau">
                {pesanTersimpan}
              </p>
            )}
            <p className="text-sm text-abu">
              Tekan tombol + di menu untuk menambahkan pesanan.
            </p>
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="flex gap-3 rounded-[18px] bg-baris p-2">
              <div className="grid size-[72px] shrink-0 place-items-center rounded-thumb bg-krem-tua">
                <MenuArt jenis={item.ilustrasi} className="size-[60px]" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex justify-between gap-2 text-base font-bold">
                  <span>{item.nama}</span>
                  <span className="tabular-nums">
                    {rupiah(item.harga * item.jumlah)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-abu tabular-nums">
                    {rupiah(item.harga)} × {item.jumlah}
                  </span>
                  <div className="flex items-center gap-1 rounded-full border border-[#D6DDD2] bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() => onUbahJumlah(item.id, item.jumlah - 1)}
                      aria-label={`Kurangi ${item.nama}`}
                      className="grid size-11 place-items-center rounded-full transition-colors duration-150 hover:bg-krem"
                    >
                      <Minus className="size-[18px]" strokeWidth={2.25} />
                    </button>
                    <span className="min-w-[18px] text-center font-bold tabular-nums">
                      {item.jumlah}
                    </span>
                    <button
                      type="button"
                      disabled={item.jumlah >= item.stok}
                      onClick={() => onUbahJumlah(item.id, item.jumlah + 1)}
                      aria-label={`Tambah ${item.nama}`}
                      className="grid size-11 place-items-center rounded-full transition-colors duration-150 hover:bg-krem disabled:text-nonaktif"
                    >
                      <Plus className="size-[18px]" strokeWidth={2.25} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="flex flex-col gap-3">
        {daftarUang.length > 0 && (
          <div
            role="group"
            aria-label="Pilihan uang diterima"
            className="flex gap-2"
          >
            {daftarUang.map((nominal, indeks) => {
              const adalahPas = indeks === 0;
              const aktif = adalahPas
                ? modeUang === "pas"
                : modeUang === "nominal" && uangDipilih === nominal;
              return (
                <button
                  key={nominal}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => onPilihChipUang(adalahPas ? "pas" : nominal)}
                  className={`min-h-11 flex-1 rounded-full border-[1.5px] px-2 text-sm font-semibold tabular-nums transition-colors duration-150 ${
                    aktif
                      ? "border-tinta bg-tinta text-white"
                      : "border-garis bg-white text-tinta"
                  }`}
                >
                  {adalahPas ? "Uang pas" : rupiah(nominal)}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-col gap-2">
          <label htmlFor="nominal-lain" className="text-[15px] font-semibold">
            Nominal lain
          </label>
          <input
            id="nominal-lain"
            type="text"
            inputMode="numeric"
            value={nominalLain}
            onChange={(e) =>
              onUbahNominalLain(e.target.value.replace(/\D/g, ""))
            }
            className={`h-[52px] rounded-full border-[1.5px] bg-white px-5 text-base tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-mustard ${
              uangKurang ? "border-merah" : "border-hijau"
            }`}
          />
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <div className="flex justify-between text-base">
            <span>Total</span>
            <span className="font-bold tabular-nums">{rupiah(total)}</span>
          </div>
          <div className="flex justify-between text-base">
            <span>Kembalian</span>
            {uangKurang ? (
              <span className="font-bold text-merah">Uang kurang</span>
            ) : hasilKembalian !== null ? (
              <span className="font-bold tabular-nums">
                {rupiah(hasilKembalian)}
              </span>
            ) : (
              <span className="font-bold text-abu">-</span>
            )}
          </div>
          <div className="flex justify-between border-t-[1.5px] border-dashed border-garis pt-2.5 text-base text-hijau">
            <span>Perkiraan laba</span>
            <span className="font-bold tabular-nums">{rupiah(laba)}</span>
          </div>
        </div>
      </div>

      {pesanError && (
        <p role="alert" className="text-sm text-merah">
          {pesanError}
        </p>
      )}

      <TombolBesar
        disabled={!bisaSimpan}
        onClick={() => {
          if (uangDiterima !== null) {
            onSimpanTransaksi(uangDiterima);
          }
        }}
      >
        {sedangMenyimpan ? (
          "Menyimpan"
        ) : (
          <>
            Simpan transaksi{" "}
            {total > 0 && <span className="tabular-nums">{rupiah(total)}</span>}
          </>
        )}
      </TombolBesar>
    </aside>
  );
}
