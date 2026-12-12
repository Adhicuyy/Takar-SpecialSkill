// Ilustrasi menu Takar. Sumber: DESIGN.md bagian 7. Jangan menggambar ilustrasi baru.
export type JenisMenu =
  | "kopi-susu" | "kopi-hitam" | "americano" | "matcha" | "cokelat"
  | "teh" | "air" | "roti" | "pisang" | "kentang";

export const DAFTAR_ILUSTRASI: { jenis: JenisMenu; label: string }[] = [
  { jenis: "kopi-susu", label: "Kopi susu" },
  { jenis: "kopi-hitam", label: "Kopi hitam" },
  { jenis: "americano", label: "Americano" },
  { jenis: "matcha", label: "Matcha" },
  { jenis: "cokelat", label: "Cokelat" },
  { jenis: "teh", label: "Teh" },
  { jenis: "air", label: "Air mineral" },
  { jenis: "roti", label: "Roti bakar" },
  { jenis: "pisang", label: "Pisang goreng" },
  { jenis: "kentang", label: "Kentang goreng" },
];

type Gelas = { c1: string; c2: string; c3: string; es: boolean; sedotan: boolean };

const GELAS: Partial<Record<JenisMenu, Gelas>> = {
  "kopi-susu": { c1: "#EAD5B5", c2: "#A86B37", c3: "#6B4222", es: true, sedotan: true },
  "kopi-hitam": { c1: "#B07A45", c2: "#3E2617", c3: "#2B1A0F", es: false, sedotan: false },
  americano: { c1: "#8A5A33", c2: "#5E3A20", c3: "#4A2D18", es: true, sedotan: false },
  matcha: { c1: "#F1ECDC", c2: "#B6CF84", c3: "#7FA650", es: true, sedotan: true },
  cokelat: { c1: "#E7CBA7", c2: "#9B6440", c3: "#6E4128", es: true, sedotan: true },
  teh: { c1: "#F0B36A", c2: "#D9822F", c3: "#BF6A22", es: true, sedotan: true },
  air: { c1: "#E6F3F7", c2: "#D3EAF1", c3: "#C2E1EB", es: true, sedotan: false },
};

const Piring = () => (
  <>
    <ellipse cx="50" cy="66" rx="45" ry="24" fill="#FFFFFF" stroke="#CFD6CC" strokeWidth="2" />
    <ellipse cx="50" cy="66" rx="34" ry="16" fill="#F5F2E8" />
  </>
);

export function MenuArt({ jenis, className }: { jenis: JenisMenu; className?: string }) {
  const label = DAFTAR_ILUSTRASI.find((d) => d.jenis === jenis)?.label ?? "Menu";
  const g = GELAS[jenis];

  return (
    <svg role="img" aria-label={label} viewBox="0 0 100 100" className={className}>
      {g && (
        <>
          <path d="M25 18H75L69.6 90Q69 94 65 94H35Q31 94 30.4 90Z" fill="#FFFFFF" stroke="#CFD6CC" strokeWidth="2" />
          {g.sedotan && <path d="M63 3L56 54" stroke="#0E5A33" strokeWidth="5" strokeLinecap="round" />}
          <path d="M28 30H72L71.2 42H28.8Z" fill={g.c1} />
          <path d="M28.8 42H71.2L69.8 64H30.2Z" fill={g.c2} />
          <path d="M30.2 64H69.8L67.6 88Q67 91 63.5 91H36.5Q33 91 32.4 88Z" fill={g.c3} />
          {g.es && (
            <>
              <rect x="34" y="33" width="14" height="12" rx="3" fill="#FFFFFF" opacity="0.55" transform="rotate(-10 41 39)" />
              <rect x="52" y="47" width="13" height="11" rx="3" fill="#FFFFFF" opacity="0.45" transform="rotate(12 58 52)" />
            </>
          )}
          <path d="M31 24L34.5 82" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        </>
      )}

      {jenis === "roti" && (
        <>
          <Piring />
          <g transform="rotate(-10 38 52)">
            <rect x="20" y="36" width="36" height="32" rx="8" fill="#C98A45" />
            <rect x="24" y="40" width="28" height="24" rx="5" fill="#F1CF93" />
            <path d="M28 46L48 46M28 53L48 53M28 60L44 60" stroke="#5A341C" strokeWidth="3.5" strokeLinecap="round" />
          </g>
          <g transform="rotate(12 62 54)">
            <rect x="44" y="38" width="36" height="32" rx="8" fill="#C98A45" />
            <rect x="48" y="42" width="28" height="24" rx="5" fill="#F1CF93" />
            <path d="M52 48L72 48M52 55L72 55M52 62L68 62" stroke="#5A341C" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        </>
      )}

      {jenis === "pisang" && (
        <>
          <Piring />
          <ellipse cx="34" cy="56" rx="22" ry="9" fill="#E3A23A" transform="rotate(-25 34 56)" />
          <ellipse cx="54" cy="52" rx="23" ry="9" fill="#EDB04A" transform="rotate(-8 54 52)" />
          <ellipse cx="66" cy="62" rx="21" ry="9" fill="#D9932F" transform="rotate(18 66 62)" />
          <path d="M22 54Q34 48 46 52M44 50Q56 46 66 52M58 60Q68 60 76 66" stroke="#B5701F" strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      )}

      {jenis === "kentang" && (
        <>
          <rect x="34" y="16" width="7" height="34" rx="3" fill="#F2C14E" transform="rotate(-12 37 33)" />
          <rect x="44" y="10" width="7" height="38" rx="3" fill="#F6CF62" />
          <rect x="53" y="14" width="7" height="36" rx="3" fill="#EDB843" transform="rotate(8 56 32)" />
          <rect x="61" y="20" width="7" height="30" rx="3" fill="#F2C14E" transform="rotate(16 64 35)" />
          <rect x="39" y="22" width="7" height="28" rx="3" fill="#EDB843" transform="rotate(4 42 36)" />
          <path d="M28 40H72L66 92H34Z" fill="#E2553F" />
          <path d="M30 52H70" stroke="#FFFFFF" strokeWidth="4" opacity="0.85" />
          <path d="M36 44L40 86" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.4" />
        </>
      )}
    </svg>
  );
}
