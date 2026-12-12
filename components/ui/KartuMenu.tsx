import { Plus } from "lucide-react";
import { MenuArt } from "@/components/ilustrasi/MenuArt";
import type { Produk } from "@/components/ui/FormMenu";
import { rupiah } from "@/lib/format";
import { stokSedikit } from "@/lib/hitung";

export type KartuMenuProps = {
  menu: Pick<Produk, "nama" | "harga" | "stok" | "ilustrasi">;
  jumlah?: number;
  onTambah?: () => void;
};

/** Kartu item menu di halaman Kasir (DESIGN.md 6.6). */
export function KartuMenu({ menu, jumlah = 0, onTambah }: KartuMenuProps) {
  const habis = menu.stok <= 0;
  const penuh = jumlah >= menu.stok;
  const sisaSedikit = stokSedikit(menu.stok);

  return (
    <div
      className={`relative flex flex-col gap-2.5 rounded-kartu border-[1.5px] border-hijau p-4 pl-[18px] transition-colors duration-150 ${
        jumlah > 0 ? "bg-[#F6FAF3]" : "bg-white"
      }`}
    >
      <div className="flex h-28 items-center justify-center">
        <MenuArt jenis={menu.ilustrasi} className="size-[104px]" />
      </div>
      <div className="flex items-end justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-[17px] font-bold leading-tight">{menu.nama}</span>
          <span className="text-base text-tinta-2 tabular-nums">
            {rupiah(menu.harga)}
          </span>
        </div>
        {habis ? (
          <button
            type="button"
            disabled
            aria-label={`${menu.nama} habis`}
            className="min-h-[52px] shrink-0 rounded-full bg-nonaktif px-4 text-[13px] font-semibold text-white"
          >
            Habis
          </button>
        ) : (
          <button
            type="button"
            disabled={penuh}
            onClick={onTambah}
            aria-label={`Tambah ${menu.nama}`}
            className={`grid size-[52px] shrink-0 place-items-center rounded-full border-[1.5px] border-hijau transition-colors duration-150 disabled:border-nonaktif disabled:bg-nonaktif disabled:text-white ${
              jumlah > 0 ? "bg-hijau text-white" : "bg-white text-hijau"
            }`}
          >
            <Plus className="size-[22px]" strokeWidth={2.25} />
          </button>
        )}
      </div>
      {jumlah > 0 && (
        <span
          aria-hidden
          className="absolute top-3.5 right-3.5 grid h-8 min-w-8 place-items-center rounded-full bg-hijau-muda px-2 text-[15px] font-bold text-hijau"
        >
          {jumlah}
        </span>
      )}
      {sisaSedikit && (
        <span className="absolute top-3.5 left-3.5 rounded-full bg-salmon px-2.5 py-1 text-[13px] font-semibold text-merah">
          Sisa {menu.stok}
        </span>
      )}
    </div>
  );
}
