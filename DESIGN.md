# DESIGN.md: Takar

Dokumen ini adalah aturan tampilan aplikasi Takar. Wajib diikuti untuk setiap
halaman dan komponen. Jangan mengarang warna, ukuran, atau gaya baru di luar
dokumen ini. Kalau ada yang tidak tercakup, tanya dulu sebelum membuat.

## 0. Cara pakai dokumen ini (untuk agent)

1. Baca dokumen ini sampai habis sebelum menulis kode tampilan.
2. Setiap kali membangun satu layar, buka gambar acuannya di `docs/screens/`
   (daftar di bagian 9). Gambar itu adalah target akhirnya.
3. Pakai token warna, radius, dan font dari `app/globals.css` (bagian 2–4).
   Dilarang menulis warna hex langsung di className, misalnya `bg-[#0E5A33]`.
   Tulis `bg-hijau`.
4. Pakai potongan kode di bagian 6 apa adanya. Boleh mengganti teks dan data,
   jangan mengganti class.
5. Ilustrasi dan logo sudah tersedia di `components/ilustrasi/` (bagian 7).
   Jangan menggambar ilustrasi baru, jangan memakai emoji, jangan memakai
   gambar dari internet.
6. Ikon hanya dari `lucide-react` dengan nama yang ada di bagian 7.
7. Sebelum menyatakan selesai, jalankan checklist di bagian 12.

## 1. Karakter

Takar adalah aplikasi kasir dan hitung HPP untuk warung kopi dan usaha
makanan kecil. Tampilannya ceria, ramah, dan rapi: latar krem hangat, hijau
tua sebagai warna utama, aksen mustard untuk angka penting, dan salmon untuk
peringatan. Bentuknya membulat besar: tombol dan input berbentuk pil, kartu
bersudut lebar. Angka uang selalu jelas dan mudah dibaca dari jauh.

## 2. Warna

Hanya warna di tabel ini yang boleh dipakai.

| Token (class)      | Hex       | Dipakai untuk |
|--------------------|-----------|---------------|
| `krem`             | `#F3F1E4` | Latar halaman |
| `krem-tua`         | `#F1EEE0` | Kotak ilustrasi kecil, chip tidak aktif di atas putih |
| `baris`            | `#FAF9F2` | Latar baris tabel, item struk, baris bahan |
| `white`            | `#FFFFFF` | Panel, kartu, input |
| `hijau`            | `#0E5A33` | Warna utama: tombol utama, nav aktif, garis kartu menu, panel hijau |
| `hijau-tua`        | `#0A3D24` | Kotak di dalam panel hijau, bar bawah di HP, hover tombol hijau |
| `hijau-motif`      | `#2E7A4E` | Garis ilustrasi dekoratif di atas latar hijau |
| `hijau-garis`      | `#3D8460` | Garis pemisah di dalam panel hijau |
| `hijau-muda`       | `#DCEBDD` | Badge sukses, badge jumlah, latar ikon + |
| `hijau-pudar`      | `#BFD8C4` | Batang grafik selain hari ini |
| `mint`             | `#D6E7DA` | Teks sekunder di atas latar hijau |
| `mustard`          | `#D9A441` | Sorotan: laba, harga disarankan, avatar, banner info |
| `mustard-muda`     | `#E3B65F` | Garis ilustrasi di atas latar mustard |
| `salmon`           | `#FBDCD3` | Badge peringatan (stok sedikit, margin rendah) |
| `merah`            | `#A3271D` | Teks peringatan di atas salmon, teks error |
| `merah-terang`     | `#D4473A` | Label "Perlu restok" (teks putih) |
| `tinta`            | `#18231C` | Teks utama, chip aktif |
| `tinta-2`          | `#3E4A42` | Harga di kartu menu, teks sekunder tebal |
| `abu`              | `#5E6A61` | Teks bantu, label kecil |
| `garis`            | `#C9D3C6` | Border input sekunder, border chip tidak aktif |
| `garis-muda`       | `#ECEADF` | Garis pemisah daftar, ilustrasi di kartu putih |
| `nonaktif`         | `#8E9A92` | Tombol yang tidak bisa ditekan |

Aturan pasangan warna (kontras sudah dicek):
- Teks di atas `hijau`: `text-white` atau `text-mint`.
- Teks di atas `mustard`: selalu `text-tinta`. Jangan teks putih di atas mustard.
- Teks di atas `salmon`: `text-merah`.
- `mustard` dan `hijau-pudar` tidak boleh dipakai sebagai warna teks.

## 3. Tipografi

Satu keluarga font saja: **Outfit** (Google Fonts), dipasang lewat
`next/font/google` (lihat `app/layout.tsx` di bagian 5). Semua angka uang
memakai `tabular-nums`.

| Peran | Class Tailwind |
|-------|----------------|
| Judul besar halaman Masuk | `text-[64px] font-extrabold leading-none tracking-[-1.5px]` (HP: `text-[44px]`) |
| Judul halaman | `text-[40px] font-extrabold leading-tight tracking-[-0.5px]` (HP: `text-[32px]`) |
| Judul panel/bagian | `text-[22px] font-bold` |
| Angka besar (laba, omzet) | `text-[44px] font-extrabold leading-none tracking-[-1px] tabular-nums` |
| Angka sedang | `text-[26px] font-extrabold tabular-nums` |
| Judul kartu kategori | `text-[28px] font-bold leading-tight` |
| Nama menu di kartu | `text-[17px] font-bold leading-tight` |
| Teks isi | `text-base` (16px) |
| Label input | `text-[15px] font-semibold` |
| Teks bantu | `text-sm text-abu` (14px) |
| Teks badge/pil kecil | `text-[13px] font-semibold` |
| Logo | `text-[26px] font-extrabold tracking-[1px]` huruf kapital "TAKAR" |

Tidak boleh ada teks lebih kecil dari 13px.

## 4. Bentuk dan jarak

Radius (token di `globals.css`):

| Elemen | Class |
|--------|-------|
| Tombol, input, chip, badge, nav | `rounded-full` (selalu pil) |
| Kotak ilustrasi kecil di daftar | `rounded-thumb` (16px) |
| Baris tabel, item struk, baris bahan | `rounded-baris` (20px) |
| Kartu menu, kartu kategori, banner | `rounded-kartu` (26px) |
| Panel putih/hijau besar | `rounded-panel` (32px) |

Aturan lain:
- Border kartu menu dan input utama: `border-[1.5px] border-hijau`.
- **Tanpa bayangan (shadow).** Satu-satunya pengecualian: bar bawah di layar HP
  memakai `shadow-[0_12px_24px_rgba(10,61,36,0.3)]`.
- Jarak memakai skala Tailwind: `gap-2`, `gap-3`, `gap-3.5`, `gap-4`, `gap-5`,
  `gap-6`. Padding panel `p-6` atau `p-7`.
- Target sentuh minimal 44px: semua tombol paling kecil `size-11` atau `min-h-11`.

## 5. Setup tema (sudah tersedia di kit)

File `app/globals.css` dan `components/ilustrasi/` di kit ini disalin ke
project apa adanya. Di `app/layout.tsx`:

```tsx
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-outfit" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={outfit.variable}>
      <body className="min-h-screen bg-krem font-sans text-tinta antialiased">{children}</body>
    </html>
  );
}
```

Ikon: `npm install lucide-react`. Tidak ada library komponen lain (tidak
memakai shadcn/ui, MUI, Chakra, dan sejenisnya).

## 6. Komponen

Potongan kode di bawah adalah bentuk final. Simpan sebagai komponen di
`components/ui/` dengan nama yang tertulis.

### 6.1 Header aplikasi (`Header.tsx`)

Tampil di semua halaman setelah login. Urutan kiri ke kanan: logo, tanggal,
navigasi pil, ruang kosong, info pengguna. Di HP elemen boleh turun baris.

```tsx
<header className="flex flex-wrap items-center gap-x-7 gap-y-4 px-8 pt-6 pb-3">
  <Link href="/kasir" className="flex items-center gap-3 text-hijau">
    <LogoMark className="size-11" />
    <span className="flex flex-col leading-none">
      <span className="text-[26px] font-extrabold tracking-[1px]">TAKAR</span>
      <span className="text-[13px] font-semibold text-abu">{namaToko}</span>
    </span>
  </Link>
  <p className="text-lg font-semibold text-hijau">Sabtu, 14 November</p>
  <nav aria-label="Menu utama" className="flex gap-1 rounded-full bg-white p-[5px]">
    {/* item aktif */}
    <Link href="/kasir" aria-current="page" className="flex min-h-11 items-center rounded-full bg-hijau px-[22px] text-base font-semibold text-white">Kasir</Link>
    {/* item tidak aktif */}
    <Link href="/produk" className="flex min-h-11 items-center rounded-full px-[22px] text-base font-semibold text-tinta hover:bg-krem">Produk</Link>
    <Link href="/laporan" className="flex min-h-11 items-center rounded-full px-[22px] text-base font-semibold text-tinta hover:bg-krem">Laporan</Link>
  </nav>
  <span className="flex-1" />
  <div className="flex items-center gap-2.5 rounded-full bg-white p-[5px]">
    <span aria-hidden className="grid size-11 place-items-center rounded-full bg-mustard text-base font-bold">SW</span>
    <span className="flex flex-col leading-tight">
      <span className="text-[15px] font-semibold">Sri Wahyuni</span>
      <span className="text-[13px] text-abu">Pemilik</span>
    </span>
    <button aria-label="Keluar" className="grid size-11 place-items-center rounded-full bg-krem"><LogOut className="size-5" /></button>
  </div>
</header>
```

Tanggal ditulis dalam Bahasa Indonesia: `tanggalPanjang()` dari `lib/format.ts`.

Isi header mengikuti camp (PRD.md bagian 3):
- Navigasi hanya memuat halaman yang sudah ada. Camp 1: Kasir. Camp 2: Kasir,
  Produk. Camp 3: Kasir, Produk, Laporan. Jangan membuat tautan ke halaman
  yang belum dibangun.
- `namaToko` = `TOKO`, nama dan inisial avatar = `PEMILIK` (`lib/data-contoh.ts`).
- Baris kecil di bawah nama: "Pemilik" di Camp 1, email akun yang login mulai Camp 2.
- Tombol Keluar baru ada mulai Camp 2.

### 6.2 Tombol

**Tombol besar** (`TombolBesar.tsx`), untuk aksi utama satu-satunya di layar
(Simpan transaksi, Masuk, Simpan HPP):

```tsx
<button className="flex min-h-16 w-full items-center gap-3.5 rounded-full bg-hijau py-2 pr-5 pl-2 text-white hover:bg-hijau-tua disabled:bg-nonaktif">
  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-hijau"><ArrowRight className="size-[22px]" strokeWidth={2.25} /></span>
  <span className="flex-1 text-center text-[17px] font-bold">Simpan transaksi <span className="tabular-nums">Rp63.000</span></span>
  <ChevronsRight aria-hidden className="size-6 opacity-60" />
</button>
```

Varian putih (di atas panel hijau): `bg-white text-hijau`, lingkaran kiri
`bg-hijau text-white`, ikon `Check`, tanpa chevron.

**Tombol sedang** (`TombolSedang.tsx`), misalnya "Tambah menu":

```tsx
<button className="flex min-h-14 items-center gap-3 rounded-full bg-hijau py-1.5 pr-[22px] pl-1.5 text-base font-bold text-white">
  <span className="grid size-11 place-items-center rounded-full bg-white text-hijau"><Plus className="size-5" strokeWidth={2.25} /></span>
  Tambah menu
</button>
```

**Tombol garis**: `flex min-h-11 items-center rounded-full border-[1.5px] border-hijau px-[18px] text-[15px] font-semibold text-hijau`

**Tombol tambah bahan** (garis putus-putus):
`flex min-h-[52px] items-center gap-2.5 rounded-full border-[1.5px] border-dashed border-hijau py-1 pr-5 pl-1 text-base font-bold text-hijau`,
dengan lingkaran kiri `grid size-[42px] place-items-center rounded-full bg-hijau-muda`.

**Tombol ikon bulat**: `grid size-11 place-items-center rounded-full` dengan
latar sesuai tempat (`bg-krem` di atas putih, `border-[1.5px] border-hijau text-hijau` untuk tombol kembali ukuran `size-[52px]`).

### 6.3 Chip dan pilihan

**Chip filter** (kategori di Produk, kategori di HP):
- aktif: `min-h-11 rounded-full bg-tinta px-5 text-[15px] font-semibold text-white`
- tidak aktif di atas krem: `... bg-white text-tinta`
- tidak aktif di atas putih: `... bg-krem-tua text-tinta`

**Pilihan bersegmen** (Makan di sini / Bawa pulang, rentang waktu laporan):

```tsx
<div role="group" className="flex rounded-full border-[1.5px] border-hijau p-1">
  <button aria-pressed="true" className="min-h-[46px] flex-1 rounded-full bg-hijau text-[15px] font-semibold text-white">Makan di sini</button>
  <button aria-pressed="false" className="min-h-[46px] flex-1 rounded-full text-[15px] font-semibold text-tinta-2">Bawa pulang</button>
</div>
```

Untuk rentang waktu di Laporan: wadah `rounded-full bg-white p-[5px]`, item aktif `bg-tinta text-white`.

**Pilihan uang diterima**: tiga tombol sama lebar `flex-1 min-h-11 rounded-full border-[1.5px] text-sm font-semibold`;
aktif `border-tinta bg-tinta text-white`, tidak aktif `border-garis bg-white text-tinta`.

### 6.4 Input

```tsx
<div className="flex flex-col gap-2">
  <label htmlFor="email" className="text-[15px] font-semibold">Email</label>
  <input id="email" className="h-[52px] rounded-full border-[1.5px] border-hijau bg-white px-5 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-mustard" />
  <span className="text-sm text-abu">Teks bantu bila perlu</span>
</div>
```

- Label selalu di atas input. Placeholder bukan pengganti label.
- Input di dalam baris bahan memakai border `border-garis`, tinggi `h-11`.
- Pilihan satuan memakai `<select>` dengan bentuk pil yang sama.
- Kolom pencarian: `flex h-[60px] items-center gap-3 rounded-full border-[1.5px] border-hijau bg-white px-[22px]`, ikon `Search` di kiri, input tanpa border di dalamnya.
- Error: border berubah `border-merah`, teks error `text-sm text-merah` di bawah input. Tanpa pop-up dan toast.

### 6.5 Kartu kategori (`KartuKategori.tsx`)

Kartu besar berilustrasi untuk filter kategori di Kasir. Grid:
`grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3.5`.

```tsx
<button aria-pressed={aktif} className={`relative flex min-h-[156px] flex-col items-start justify-between gap-[22px] overflow-hidden rounded-kartu border-[1.5px] px-5 py-[18px] text-left ${aktif ? "border-hijau bg-hijau text-white" : "border-white bg-white text-tinta"}`}>
  <KategoriArt jenis="kopi" className={`pointer-events-none absolute -right-7 -bottom-10 size-[150px] ${aktif ? "text-hijau-motif" : "text-garis-muda"}`} />
  <span className={`relative rounded-full border-[1.5px] px-3.5 py-1.5 text-[13px] font-semibold ${aktif ? "border-white" : "border-tinta"}`}>Tersedia</span>
  <span className="relative flex flex-col gap-0.5">
    <span className="text-[28px] font-bold leading-tight">Kopi</span>
    <span className="text-[15px] opacity-85">3 menu</span>
  </span>
</button>
```

Label status: "Semua menu", "Tersedia", atau "Perlu restok". "Perlu restok"
muncul jika ada menu di kategori itu dengan stok ≤ 5, memakai
`border-merah-terang bg-merah-terang text-white`.

### 6.6 Kartu menu (`KartuMenu.tsx`)

Grid: `grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3.5`.

```tsx
<div className={`relative flex flex-col gap-2.5 rounded-kartu border-[1.5px] border-hijau p-4 pl-[18px] ${jumlah > 0 ? "bg-[#F6FAF3]" : "bg-white"}`}>
  <div className="flex h-28 items-center justify-center"><MenuArt jenis={menu.ilustrasi} className="size-[104px]" /></div>
  <div className="flex items-end justify-between gap-2">
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-[17px] font-bold leading-tight">{menu.nama}</span>
      <span className="text-base text-tinta-2 tabular-nums">{rupiah(menu.harga)}</span>
    </div>
    <button aria-label={`Tambah ${menu.nama}`} className={`grid size-[52px] shrink-0 place-items-center rounded-full border-[1.5px] border-hijau ${jumlah > 0 ? "bg-hijau text-white" : "bg-white text-hijau"}`}><Plus className="size-[22px]" strokeWidth={2.25} /></button>
  </div>
  {jumlah > 0 && <span aria-hidden className="absolute top-3.5 right-3.5 grid h-8 min-w-8 place-items-center rounded-full bg-hijau-muda px-2 text-[15px] font-bold text-hijau">{jumlah}</span>}
  {menu.stok <= 5 && <span className="absolute top-3.5 left-3.5 rounded-full bg-salmon px-2.5 py-1 text-[13px] font-semibold text-merah">Sisa {menu.stok}</span>}
</div>
```

Catatan: `bg-[#F6FAF3]` adalah satu-satunya hex yang boleh ditulis langsung
(latar kartu yang sudah ada di struk).

### 6.7 Panel struk dan item pesanan

Panel kanan di Kasir: `flex w-full max-w-[440px] flex-col gap-[18px] rounded-panel bg-white p-[22px]`.
Isi dari atas: judul "Struk transaksi" + nomor, badge jumlah item, pilihan
bersegmen jenis pesanan, input nama pembeli (opsional), kotak pesanan,
pembayaran, tombol besar.

Kotak pesanan: `flex min-h-[120px] flex-col gap-2.5 rounded-[24px] border-[1.5px] border-hijau p-2.5`.

Item pesanan:

```tsx
<div className="flex gap-3 rounded-[18px] bg-baris p-2">
  <div className="grid size-[72px] shrink-0 place-items-center rounded-thumb bg-krem-tua"><MenuArt jenis={item.ilustrasi} className="size-[60px]" /></div>
  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
    <div className="flex justify-between gap-2 text-base font-bold"><span>{item.nama}</span><span className="tabular-nums">{rupiah(item.subtotal)}</span></div>
    <div className="flex items-center justify-between gap-2">
      <span className="text-sm text-abu">{rupiah(item.harga)} × {item.jumlah}</span>
      <div className="flex items-center gap-1 rounded-full border border-[#D6DDD2] bg-white p-0.5">
        <button aria-label={`Kurangi ${item.nama}`} className="grid size-11 place-items-center rounded-full"><Minus className="size-[18px]" strokeWidth={2.25} /></button>
        <span className="min-w-[18px] text-center font-bold">{item.jumlah}</span>
        <button aria-label={`Tambah ${item.nama}`} className="grid size-11 place-items-center rounded-full"><Plus className="size-[18px]" strokeWidth={2.25} /></button>
      </div>
    </div>
  </div>
</div>
```

Ringkasan pembayaran: baris `flex justify-between text-base` untuk Total dan
Kembalian (angka `font-bold tabular-nums`), lalu garis
`border-t-[1.5px] border-dashed border-garis pt-2.5` dengan baris "Perkiraan
laba" berwarna `text-hijau`.

### 6.8 Badge

`rounded-full px-3 py-1.5 text-[15px] font-bold` (versi kecil: `px-2.5 py-1 text-[13px] font-semibold`).

| Arti | Class warna |
|------|-------------|
| Baik/sukses (margin sehat, laba) | `bg-hijau-muda text-hijau` |
| Peringatan (stok sedikit, margin < 30%) | `bg-salmon text-merah` |
| Netral (stok normal, belum ada data) | `bg-krem-tua text-abu` |
| Sorotan (hari ini di grafik) | `bg-mustard text-tinta` |

### 6.9 Panel

- Panel putih: `rounded-panel bg-white p-7`.
- Panel hijau (rincian HPP, hero laporan): `relative overflow-hidden rounded-panel bg-hijau p-7 text-white`,
  dengan satu `KategoriArt` dekoratif di pojok kanan atas: `absolute -top-20 -right-20 size-60 text-hijau-motif`.
- Kotak di dalam panel hijau: `rounded-[22px] bg-hijau-tua p-4`.
- Kotak sorotan mustard: `rounded-[24px] bg-mustard p-5 text-tinta`.
- Banner info (mustard): `relative overflow-hidden rounded-kartu bg-mustard px-6 py-5`, tombol di dalamnya `rounded-full bg-tinta text-white min-h-12 px-[22px] font-bold`.

### 6.10 Tabel

```tsx
<div className="overflow-x-auto rounded-[30px] bg-white p-2.5">
  <table className="w-full min-w-[860px] border-separate border-spacing-y-1.5 text-base">
    <thead><tr className="text-left text-sm text-abu"><th className="px-4 py-2 font-semibold">Menu</th>…</tr></thead>
    <tbody>
      <tr className="bg-baris">{/* baris genap bg-baris, ganjil bg-white */}
        <th scope="row" className="rounded-l-baris py-2 pr-4 pl-2 text-left font-bold">…</th>
        …
        <td className="rounded-r-baris px-4 py-2 text-right">…</td>
      </tr>
    </tbody>
  </table>
</div>
```

Angka rata kanan dan `tabular-nums`. Tidak ada garis vertikal maupun horizontal di tabel.

### 6.11 Grafik batang (Laporan)

Dibuat dengan `div`, tanpa library grafik.
- Wadah batang: `flex h-[250px] items-end gap-3`.
- Tinggi batang = nilai ÷ nilai maksimum × 200px. Satu skala untuk semua batang.
- Batang: `w-full max-w-[52px] rounded-2xl`, hari ini `bg-hijau`, hari lain `bg-hijau-pudar`.
- Nilai di atas batang: hari ini memakai badge sorotan, hari lain `text-[13px] font-bold text-abu`.
- Label hari di bawah, `text-sm`, hari ini ditulis "Hari ini" dan `font-bold text-tinta`.
- Bar horizontal (laba per menu): jalur `h-2.5 rounded-full bg-[#EFEDE1]`, isi `bg-hijau` untuk peringkat 1 dan `bg-[#7FB08E]` untuk lainnya.

### 6.12 Form menu (`FormMenu.tsx`)

Dipakai untuk "Tambah menu" dan "Ubah menu" di `/produk`. Muncul sebagai panel
putih di atas tabel, **bukan pop-up atau modal**. Saat terbuka, tombol
"Tambah menu" di judul disembunyikan.

```tsx
<form className="flex flex-col gap-5 rounded-panel bg-white p-7">
  <div className="flex items-center justify-between gap-3">
    <h2 className="text-[22px] font-bold">Tambah menu</h2>
    <button type="button" aria-label="Tutup form" className="grid size-11 place-items-center rounded-full bg-krem"><X className="size-5" /></button>
  </div>
  <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
    {/* Isian memakai pola 6.4: Nama menu, Kategori, Harga jual, HPP (boleh kosong), Stok */}
    {/* Kategori: <input list="daftar-kategori"> + <datalist> berisi kategori yang sudah ada */}
    {/* Angka: <input inputMode="numeric">, teks bantu "Tanpa titik, misalnya 20000" */}
  </div>
  <fieldset className="flex flex-col gap-2.5">
    <legend className="mb-2.5 text-[15px] font-semibold">Ilustrasi</legend>
    <div className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-2.5">
      {DAFTAR_ILUSTRASI.map((il) => (
        <label key={il.jenis} className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-thumb border-[1.5px] p-2 ${dipilih === il.jenis ? "border-hijau bg-[#F6FAF3]" : "border-garis-muda bg-baris"}`}>
          <input type="radio" name="ilustrasi" value={il.jenis} className="sr-only" />
          <MenuArt jenis={il.jenis} className="size-14" />
          <span className="text-[13px] font-semibold">{il.label}</span>
        </label>
      ))}
    </div>
  </fieldset>
  <div className="flex flex-wrap items-center gap-3">
    {/* TombolSedang tanpa lingkaran ikon: "Simpan menu" */}
    <button className="flex min-h-14 items-center rounded-full bg-hijau px-7 text-base font-bold text-white hover:bg-hijau-tua">Simpan menu</button>
    {/* Tombol garis: "Batal" */}
    <button type="button" className="flex min-h-11 items-center rounded-full border-[1.5px] border-hijau px-[18px] text-[15px] font-semibold text-hijau">Batal</button>
  </div>
</form>
```

- Ilustrasi dipilih dari 10 `MenuArt` di `DAFTAR_ILUSTRASI`. Fokus keyboard
  pada radio harus terlihat: beri `has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-mustard` pada label.
- Mode Ubah: judul "Ubah menu", isian terisi data menu.
- Hapus menu (PR Camp 2): di mode Ubah, tombol garis "Hapus menu" di kanan
  bawah. Setelah diklik berganti menjadi teks "Hapus menu ini?", tombol
  `rounded-full bg-merah-terang text-white min-h-11 px-[18px] font-semibold`
  "Ya, hapus menu ini", dan tombol garis "Batal".
- Peringatan harga di bawah HPP (Camp 3): `text-sm text-merah` di bawah isian
  Harga jual.

### 6.13 Daftar kosong (Produk dan Kasir)

Ditampilkan saat akun belum punya menu sama sekali.

```tsx
<div className="relative flex flex-col items-start gap-4 overflow-hidden rounded-panel bg-white p-7">
  <KategoriArt jenis="semua" className="pointer-events-none absolute -right-10 -bottom-12 size-56 text-garis-muda" />
  <h2 className="relative text-[22px] font-bold">Belum ada menu di tokomu.</h2>
  <p className="relative max-w-[460px] text-base text-tinta-2">Pakai menu yang sudah kamu siapkan di Camp 1, atau tambah satu per satu.</p>
  <div className="relative flex flex-wrap gap-3">
    {/* tombol mustard */}
    <button className="flex min-h-14 items-center gap-3 rounded-full bg-mustard py-1.5 pr-[22px] pl-1.5 text-base font-bold text-tinta">
      <span className="grid size-11 place-items-center rounded-full bg-white text-tinta"><Sparkles className="size-5" /></span>
      Isi dengan menu contoh
    </button>
    {/* TombolSedang "Tambah menu" (6.2) */}
  </div>
</div>
```

Di Kasir, versi kosong hanya berisi judul, kalimat "Tambah menu dulu di
halaman Produk." dan tombol garis yang menuju `/produk`.

## 7. Ilustrasi, logo, dan ikon

Semua sudah tersedia di kit. Jangan membuat ilustrasi baru.

| Komponen | File | Cara pakai |
|----------|------|------------|
| `LogoMark` | `components/ilustrasi/Logo.tsx` | `<LogoMark className="size-11" />` (varian terang: `terang`) |
| `MenuArt` | `components/ilustrasi/MenuArt.tsx` | `<MenuArt jenis="kopi-susu" className="size-[104px]" />` |
| `KategoriArt` | `components/ilustrasi/KategoriArt.tsx` | `<KategoriArt jenis="kopi" className="size-[150px] text-hijau-motif" />` (warna dari `text-*`) |
| Favicon | `public/logo.svg` | `app/icon.svg` atau metadata |

Pilihan `jenis` untuk `MenuArt` (disimpan di kolom `ilustrasi` tiap menu):
`kopi-susu`, `kopi-hitam`, `americano`, `matcha`, `cokelat`, `teh`, `air`,
`roti`, `pisang`, `kentang`.

Pilihan `jenis` untuk `KategoriArt`: `semua` (cangkir), `kopi` (biji kopi),
`non-kopi` (daun), `makanan` (donat).

Ikon `lucide-react` yang dipakai (ukuran `size-5`, `strokeWidth={2}`; di
tombol bulat besar `size-[22px]` `strokeWidth={2.25}`):

| Ikon | Dipakai di |
|------|------------|
| `Plus`, `Minus` | Tambah menu, stepper jumlah, tambah bahan |
| `X` | Hapus bahan, tutup form menu |
| `Search` | Kolom pencarian |
| `ArrowRight` | Lingkaran kiri tombol besar |
| `ChevronsRight` | Ujung kanan tombol besar |
| `ArrowLeft` | Tombol kembali |
| `Check` | Tombol simpan di panel hijau |
| `LogOut` | Tombol keluar |
| `Sparkles` | Tombol "Isi contoh" dan "Isi dengan menu contoh" |
| `ChevronDown` | Pilihan satuan |
| `Receipt` | Bar struk di HP |
| `Menu` | Tombol menu di HP |
| `BarChart3` | Kartu contoh laba di halaman Masuk |

Ikon hanya dipakai di tombol. Tidak ada ikon dekoratif di samping judul.

## 8. Format dan teks

- Rupiah: `Rp20.000` (tanpa spasi, titik ribuan). Pakai fungsi `rupiah()` di
  `lib/format.ts`: `"Rp" + n.toLocaleString("id-ID")`.
- Jam: `14.32`. Tanggal: `Sabtu, 14 November`.
- Persen: `58%`.
- Semua teks UI Bahasa Indonesia sehari-hari, kalimat biasa (bukan huruf
  kapital semua), kecuali logo "TAKAR".
- Tombol memakai kata kerja yang jelas: "Simpan transaksi", "Tambah menu",
  "Hitung HPP", "Isi contoh", "Reset", "Masuk", "Keluar".
- Pesan kosong mengarahkan aksi: "Tekan tombol + di menu untuk menambahkan pesanan."
- Pesan sukses memakai kata yang sama dengan tombolnya: tombol "Simpan
  transaksi" → pesan "Transaksi #065 tersimpan."

## 9. Pola layar

Gambar acuan ada di `docs/screens/`. Ukuran desain 1440px; semua layar harus
tetap rapi di lebar 375px (kolom turun ke bawah).

### 9.1 Masuk (`/masuk`) → `docs/screens/masuk.png`

```
+-----------------------------------+---------------------------+
| PANEL HIJAU (rounded-panel)       |                           |
|  LogoMark terang + TAKAR          |  Masuk ke tokomu          |
|                                   |  Pakai email yang ...     |
|  Jualan ramai,                    |  [Email            ]      |
|  untung jelas.     (64px)         |  [Kata sandi       ]      |
|  Kasir, hitung HPP, dan ...       |  (TombolBesar: Masuk)     |
|  [kartu putih miring: contoh laba]|  Belum punya akun? Daftar |
|        ilustrasi biji kopi besar  |                           |
+-----------------------------------+---------------------------+
```
Halaman `p-6`, dua kolom `flex flex-wrap gap-6`, masing-masing `flex-1 basis-[480px]`.
Kartu contoh laba: `rounded-[24px] bg-white -rotate-2`.

Tautan "Belum punya akun? Daftar" di gambar acuan **tidak dibuat** di kelas.
Tautan itu hanya untuk eksplorasi mandiri (PRD.md C2.8). Pesan login gagal
memakai pola error 6.4 di bawah tombol.

### 9.2 Kasir (`/kasir`) → `docs/screens/kasir.png`

```
HEADER
+------------------------------------------------+------------------+
| [ Cari menu                                  ] | STRUK TRANSAKSI  |
| [Semua] [Kopi]  [Non-kopi] [Makanan]  kartu    | #065    [4 item] |
|  kategori besar berilustrasi                   | (Makan|Bawa)     |
| [menu][menu][menu][menu]   kartu menu          | Nama pembeli     |
| [menu][menu][menu][menu]   4 kolom             | [item pesanan]   |
| [menu][menu]                                   | Pembayaran       |
|                                                | (TombolBesar)    |
+------------------------------------------------+------------------+
```
Wadah: `flex flex-wrap items-start gap-6 px-8 pt-3 pb-8`. Kolom kiri
`flex-[999_1_560px] min-w-0`, panel struk `flex-[1_1_360px] max-w-[440px]`.

### 9.3 Kasir di HP → `docs/screens/kasir-hp.png`

Bagian atas hijau (sapaan, judul "Kasir" 44px putih, pencarian
`bg-white/15`), lalu lembar putih `rounded-t-[32px]` berisi chip kategori dan
daftar menu (nama, keterangan, harga di kiri; kotak ilustrasi
`size-24 rounded-[22px] bg-krem` di kanan dengan tombol + bulat di pojoknya).
Bar bawah melayang `rounded-full bg-hijau-tua` berisi jumlah item, total,
dan "Bayar".

### 9.4 Produk (`/produk`) → `docs/screens/produk.png`

Judul + jumlah menu, TombolSedang "Tambah menu" di kanan. Banner mustard jika
ada menu tanpa HPP (Camp 3). Chip kategori. Form menu (6.12) muncul di antara
judul dan tabel saat dibuka. Tabel (6.10) dengan kolom: Menu (kotak
ilustrasi 60px + nama + kategori), Harga jual, HPP, Margin (badge), Stok
(badge), Aksi.
- Kolom Aksi Camp 2: tombol garis "Ubah".
- Kolom Aksi Camp 3: tombol garis "Ubah", lalu "Hitung HPP" (tombol mustard
  `bg-mustard text-tinta`) jika HPP kosong atau tombol garis "Ubah HPP".
- Margin dari `marginPersen()` di `lib/hitung.ts`. Di bawah 30% memakai badge
  peringatan. HPP kosong: tulis "-" dengan badge netral.
- Akun tanpa menu: tabel diganti tampilan kosong (6.13).

### 9.5 Hitung HPP (`/produk/[id]/hpp`) → `docs/screens/hitung-hpp.png`

Dua kolom: panel putih (form) dan panel hijau (rincian), lihat 6.9.
Panel putih: tombol kembali bulat, kotak ilustrasi menu 76px, judul, input
porsi dan target margin, daftar bahan (`rounded-[22px] bg-baris`), tombol
tambah bahan, biaya lain. Panel hijau: rincian biaya, dua kotak (HPP per
porsi, laba per porsi), kotak mustard "Harga jual disarankan", tombol besar
varian putih "Simpan HPP ke menu".

### 9.6 Laporan (`/laporan`) → `docs/screens/laporan.png`

Judul + pilihan rentang waktu. Hero panel hijau berisi rumus:
`Omzet − HPP terjual = Laba kotor`, operator dalam lingkaran
`size-14 rounded-full bg-hijau-tua`, laba di kotak mustard. Lalu dua panel
putih berdampingan: grafik batang 7 hari (6.11) dan laba per menu. Terakhir
panel tabel transaksi terakhir dengan laba sebagai badge sukses.

### 9.7 Kalkulator HPP free class (`/`) → `docs/screens/kalkulator.png`

Versi mandiri dari 9.5 tanpa login dan tanpa navigasi. Header: LogoMark +
"TAKAR" / "Kalkulator HPP" di kiri, tombol garis "Isi contoh" (ikon
`Sparkles`) dan tombol putih "Reset" di kanan. Panel putih berisi judul
"Hitung modal per porsi", input nama produk dan porsi, daftar bahan yang bisa
diedit (tiap bahan: baris 1 = nama, biaya, tombol hapus; baris 2 = grup
"Beli" berisi harga, jumlah, satuan dan grup "Dipakai" berisi jumlah, satuan),
lalu "Biaya lain dan target". Panel hijau berisi rincian, tanpa tombol simpan.

## 10. Gerak

- Hanya transisi warna: `transition-colors duration-150`.
- Tanpa animasi masuk, tanpa efek membesar saat hover, tanpa loading spinner
  dekoratif.

## 11. Larangan

Tampilan "AI banget" yang wajib dihindari:

- Emoji di mana pun, termasuk judul, tombol, dan pesan.
- Gradien dalam bentuk apa pun.
- Warna ungu, violet, indigo, biru, atau warna lain di luar bagian 2.
- Bayangan (`shadow-*`) selain bar bawah di HP.
- Glassmorphism, `backdrop-blur`, glow, neon.
- Tombol atau input bersudut kecil (`rounded`, `rounded-md`, `rounded-lg`).
  Tombol, input, chip, dan badge selalu `rounded-full`.
- Font selain Outfit (termasuk Inter, Roboto, Arial, font monospace).
- Grid kartu "fitur" berikon, hero di tengah dengan dua tombol, testimoni,
  FAQ, pricing, atau bagian lain yang tidak diminta PRD.
- Ikon di dalam lingkaran berwarna sebagai hiasan judul.
- Label kecil huruf kapital semua di atas judul.
- Teks bahasa Inggris (Submit, Dashboard, Loading, Total Revenue), lorem ipsum,
  angka atau testimoni karangan.
- Library komponen (shadcn/ui, MUI, dan sejenisnya) dan library grafik.
- Gambar dari internet. Pakai `MenuArt` dan `KategoriArt`.

## 12. Checklist sebelum selesai

- [ ] Layar sudah dibandingkan dengan gambar di `docs/screens/`.
- [ ] Tidak ada hex langsung di className selain `bg-[#F6FAF3]`, `bg-[#EFEDE1]`, `bg-[#7FB08E]`, `border-[#D6DDD2]`.
- [ ] Cari karakter emoji di semua file: hasilnya nol.
- [ ] Tidak ada class `shadow-`, `gradient`, `backdrop-blur`, `rounded-md`, `rounded-lg`.
- [ ] Semua tombol minimal 44px dan punya teks atau `aria-label`.
- [ ] Semua input punya `<label>`.
- [ ] Semua angka uang memakai `rupiah()` dan `tabular-nums`.
- [ ] Rapi di lebar 375px dan 1440px.
- [ ] Semua teks UI berbahasa Indonesia.
