// Logo Takar. Sumber: DESIGN.md bagian 7. Jangan diubah.
type Props = { className?: string; terang?: boolean };

/** Ikon logo: cangkir dengan uap. `terang` dipakai di atas latar hijau. */
export function LogoMark({ className, terang = false }: Props) {
  const kotak = terang ? "#F3F1E4" : "#0E5A33";
  const isi = terang ? "#0E5A33" : "#F3F1E4";
  return (
    <svg aria-hidden="true" viewBox="0 0 44 44" className={className}>
      <rect width="44" height="44" rx="14" fill={kotak} />
      <path d="M12 19h18v4.5a9 9 0 0 1-18 0z" fill={isi} />
      <path d="M30 21h2.5a3 3 0 0 1 0 6H29" stroke={isi} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M17 9.5c0 2.5 2.5 2.5 2.5 5M23 9.5c0 2.5 2.5 2.5 2.5 5" stroke="#D9A441" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** Logo lengkap: ikon + tulisan TAKAR + teks kecil di bawahnya. */
export function Logo({ subjudul, terang = false }: { subjudul?: string; terang?: boolean }) {
  return (
    <span className={`flex items-center gap-3 ${terang ? "text-white" : "text-hijau"}`}>
      <LogoMark className="size-11" terang={terang} />
      <span className="flex flex-col leading-none">
        <span className="text-[26px] font-extrabold tracking-[1px]">TAKAR</span>
        {subjudul && <span className={`text-[13px] font-semibold ${terang ? "text-mint" : "text-abu"}`}>{subjudul}</span>}
      </span>
    </span>
  );
}
