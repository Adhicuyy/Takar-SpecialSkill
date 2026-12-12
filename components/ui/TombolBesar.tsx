import type { ReactNode } from "react";
import { ArrowRight, Check, ChevronsRight } from "lucide-react";

export type TombolBesarProps = {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
  varian?: "hijau" | "putih";
};

/** Tombol aksi utama satu-satunya di layar (DESIGN.md 6.2). */
export function TombolBesar({
  children,
  onClick,
  disabled = false,
  type = "button",
  varian = "hijau",
}: TombolBesarProps) {
  const adalahPutih = varian === "putih";

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`flex min-h-16 w-full items-center gap-3.5 rounded-full py-2 pr-5 pl-2 transition-colors duration-150 disabled:bg-nonaktif disabled:text-white ${
        adalahPutih
          ? "bg-white text-hijau hover:bg-krem"
          : "bg-hijau text-white hover:bg-hijau-tua"
      }`}
    >
      <span
        className={`grid size-12 shrink-0 place-items-center rounded-full ${
          adalahPutih ? "bg-hijau text-white" : "bg-white text-hijau"
        }`}
      >
        {adalahPutih ? (
          <Check className="size-[22px]" strokeWidth={2.25} />
        ) : (
          <ArrowRight className="size-[22px]" strokeWidth={2.25} />
        )}
      </span>
      <span className="flex-1 text-center text-[17px] font-bold">{children}</span>
      {!adalahPutih && (
        <ChevronsRight aria-hidden className="size-6 opacity-60" />
      )}
    </button>
  );
}
