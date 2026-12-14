import type { ReactNode } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";

export type TombolSedangProps = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
};

const KELAS_TOMBOL_SEDANG =
  "inline-flex min-h-14 items-center gap-3 rounded-full bg-hijau py-1.5 pr-[22px] pl-1.5 text-base font-bold text-white transition-colors duration-150 hover:bg-hijau-tua disabled:bg-nonaktif";

/** Tombol sedang dengan lingkaran ikon + di kiri (DESIGN.md 6.2). */
export function TombolSedang({
  children,
  href,
  onClick,
  disabled = false,
  type = "button",
}: TombolSedangProps) {
  const isi = (
    <>
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-hijau">
        <Plus className="size-5" strokeWidth={2.25} />
      </span>
      {children}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={KELAS_TOMBOL_SEDANG}>
        {isi}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={KELAS_TOMBOL_SEDANG}
    >
      {isi}
    </button>
  );
}
