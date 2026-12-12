# PRD: Takar (Intensive Camp)

Takar adalah aplikasi kasir (POS) untuk warung kopi dan usaha makanan kecil.
Aplikasi ini dibangun bertahap dalam tiga camp. Setiap camp punya bagian
sendiri di dokumen ini, lengkap dengan fitur, aturan, dan kriteria selesai.

## 0. Cara pakai dokumen ini (untuk agent)

1. Kerjakan hanya bagian camp yang disebut di prompt. Bagian camp lain hanya
   konteks. Jangan membangun fitur dari camp berikutnya lebih dulu.
2. Tampilan selalu mengikuti `DESIGN.md`. Kalau PRD menyebut "DESIGN.md
   bagian X", buka bagian itu dan gambar acuannya di `docs/screens/`.
3. Aturan kerja ada di `AGENTS.md`. Semua rumus ada di `lib/hitung.ts` dan
   sudah jadi. Pakai fungsinya, jangan menulis rumus baru.
4. Kalau PRD, DESIGN.md, dan AGENTS.md bertentangan, berhenti dan tanyakan.

## 1. Produk

**Pengguna:** pemilik usaha kecil yang menjaga kasir sendiri, sering dari HP,
tidak paham akuntansi. Contoh di dokumen ini: Sri Wahyuni, pemilik "Kopi Tepi
Jalan".

**Masalah yang diselesaikan:**
- Mencatat penjualan dengan cepat, termasuk kembalian.
- Tahu modal (HPP) tiap menu dan harga jual yang menguntungkan.
- Tahu laba kotor harian, bukan cuma omzet.

**Satu akun = satu toko.** Tidak ada multi-cabang, karyawan, atau peran.

## 2. File yang sudah jadi di starter repo

Jangan menulis ulang file ini. Pakai apa adanya.

| File | Isi |
|------|-----|
| `app/globals.css` | Token warna, radius, font (DESIGN.md bagian 2–5) |
| `components/ilustrasi/` | `LogoMark`, `Logo`, `MenuArt` (10 ilustrasi), `KategoriArt` (4 ilustrasi) |
| `lib/format.ts` | `rupiah()`, `tanggalPanjang()`, `jam()` |
| `lib/hitung.ts` | Semua rumus: HPP, harga jual, margin, total struk, kembalian, pilihan uang, laba |
| `lib/data-contoh.ts` | `TOKO`, `PEMILIK`, dan `MENU`. Peserta mengganti isinya dengan usahanya sendiri |
| `.agents/skills/cek-keamanan/` | Skill pemeriksa keamanan (dipakai di Camp 3) |

## 3. Peta halaman

| Halaman | Dibuat di | Login? | DESIGN.md | Gambar acuan |
|---------|-----------|--------|-----------|--------------|
| `/` | Camp 1 | - | - | Mengarahkan ke `/kasir` |
| `/kasir` | Camp 1, disambung ke database di Camp 2 | Mulai Camp 2 | 9.2, 9.3 | `kasir.png`, `kasir-hp.png` |
| `/masuk` | Camp 2 | Tidak | 9.1 | `masuk.png` |
| `/produk` | Camp 2 | Ya | 9.4, 6.12, 6.13 | `produk.png` |
| `/produk/[id]/hpp` | Camp 3 | Ya | 9.5 | `hitung-hpp.png` |
| `/laporan` | Camp 3 | Ya | 9.6, 6.11 | `laporan.png` |

Navigasi di header hanya menampilkan halaman yang sudah ada:
Camp 1 = Kasir. Camp 2 = Kasir, Produk. Camp 3 = Kasir, Produk, Laporan.
Tidak boleh ada tombol atau tautan yang belum berfungsi.

---

## Camp 1: Kasir dengan data contoh

**Tujuan:** halaman Kasir berjalan dengan menu dari `lib/data-contoh.ts`,
online di Vercel, dan rapi di HP. Belum ada login dan database.

### C1.1 Header (DESIGN.md 6.1)
- Kiri ke kanan: `Logo`, tanggal hari ini (`tanggalPanjang()`), navigasi pil,
  ruang kosong, info pengguna.
- Di bawah tulisan TAKAR: nama `TOKO` dari `lib/data-contoh.ts`.
- Info pengguna: avatar bulat mustard berisi inisial `PEMILIK`, nama
  `PEMILIK`, dan keterangan "Pemilik". Tombol Keluar belum ada di Camp 1.

### C1.2 Cari menu dan kartu kategori (DESIGN.md 6.4, 6.5)
- Kolom "Cari menu" menyaring kartu menu berdasarkan nama, tidak peka huruf
  besar-kecil. Contoh: "kopi" menampilkan Es Kopi Susu Gula Aren dan Kopi Hitam.
- Kartu kategori: "Semua" lalu setiap kategori unik dari data menu, sesuai
  urutan kemunculannya. Teks bawah: "n menu".
- Ilustrasi kartu kategori (`KategoriArt`): Semua = `semua`, Kopi = `kopi`,
  Non-kopi = `non-kopi`, Makanan = `makanan`. Kategori lain memakai `semua`.
- Label status: "Semua menu" untuk kartu Semua, "Perlu restok" jika ada menu
  di kategori itu dengan stok ≤ 5 (`stokSedikit()`), selain itu "Tersedia".
- Klik kartu kategori menyaring menu. Kartu aktif berwarna hijau. Pencarian
  dan kategori bisa dipakai bersamaan.

### C1.3 Kartu menu (DESIGN.md 6.6)
- Grid kartu: ilustrasi `MenuArt`, nama, harga, tombol +.
- Tombol + menambah 1 ke struk. Badge jumlah muncul di kanan atas jika menu
  ada di struk.
- Badge "Sisa n" di kiri atas jika stok ≤ 5.
- Jumlah di struk tidak boleh melebihi stok. Tombol + nonaktif saat jumlah di
  struk sama dengan stok, dan nonaktif dengan teks "Habis" saat stok 0.

### C1.4 Panel struk (DESIGN.md 6.7)
Urutan dari atas:
1. Judul "Struk transaksi", nomor transaksi tiga digit (`#001`), badge jumlah
   item (total semua jumlah, misalnya "4 item").
2. Pilihan bersegmen jenis pesanan: "Makan di sini" (bawaan) dan "Bawa pulang".
3. Input "Nama pembeli (opsional)".
4. Kotak pesanan berisi item (stepper − dan +). Jumlah 0 menghapus item.
   Kosong: "Tekan tombol + di menu untuk menambahkan pesanan."
5. Pembayaran: chip pilihan uang dari `pilihanUang(total)`; chip pertama
   bertuliskan "Uang pas". Di bawahnya input angka "Nominal lain".
   Baris Total, Kembalian (`kembalian()`), dan Perkiraan laba (`perkiraanLaba()`).
   Jika uang kurang, baris Kembalian menulis "Uang kurang" dengan `text-merah`.
6. Tombol besar "Simpan transaksi" diikuti total. Nonaktif jika struk kosong,
   belum memilih uang, atau uang kurang.

Simpan transaksi di Camp 1 hanya di state halaman: tampilkan pesan
"Transaksi #001 tersimpan." di kotak pesanan, kosongkan struk, dan nomor
naik satu. Stok tidak berubah. Semua hilang saat halaman di-refresh. Itu
memang disengaja, database baru di Camp 2.

### C1.5 Tampilan HP (DESIGN.md 9.3)
- Di bawah 768px: bagian atas hijau (sapaan "Halo, {nama depan PEMILIK}",
  judul "Kasir", pencarian), lalu lembar putih berisi chip kategori dan
  daftar menu satu kolom.
- Panel struk tampil di bawah daftar menu. Bar bawah melayang menampilkan
  jumlah item, total, dan tombol "Bayar" yang menggulir ke panel struk.
  Bar bawah hanya muncul jika struk berisi.

### C1.6 Di luar cakupan Camp 1
Login, database, halaman Produk dan Laporan, mencetak struk, pajak, diskon.

### C1.7 Kriteria selesai Camp 1
Dengan `lib/data-contoh.ts` bawaan:
- [ ] Tambah 2 Es Kopi Susu Gula Aren, 1 Pisang Goreng, 1 Es Teh Manis:
      badge "4 item", total **Rp63.000**, perkiraan laba **Rp35.000**.
- [ ] Pilihan uang yang muncul: Uang pas, Rp70.000, Rp100.000.
      Pilih Rp100.000: kembalian **Rp37.000**.
- [ ] Kategori Makanan: 3 menu, label "Perlu restok", Roti Bakar Cokelat
      berbadge "Sisa 4", dan tombol + Roti Bakar nonaktif setelah 4 kali ditekan.
- [ ] Cari "kopi": 2 menu.
- [ ] Rapi di lebar 375px dan 1440px, dibandingkan dengan `kasir.png` dan `kasir-hp.png`.
- [ ] `npm run build` berhasil, checklist DESIGN.md bagian 12 lolos.
- [ ] Online di Vercel dan bisa dibuka dari HP.

Checkpoint: `sesi-0` (starter), `langkah-1` (header), `langkah-2` (kartu),
`langkah-3` (struk), `camp1-selesai` (online).

---

## Camp 2: Login dan database

**Tujuan:** menu dan transaksi tersimpan di Supabase, setiap toko hanya
melihat datanya sendiri, dan menu bisa dikelola dari halaman Produk.

### C2.1 Supabase dan kunci
- Library yang boleh dipasang di Camp 2: `@supabase/supabase-js` dan
  `@supabase/ssr`. Ikuti pola resmi Supabase untuk Next.js App Router:
  klien browser, klien server, dan pengecekan sesi di `proxy.ts`
  (Next.js 16, pengganti `middleware.ts`).
- Kunci di `.env.local`: `NEXT_PUBLIC_SUPABASE_URL` dan
  `NEXT_PUBLIC_SUPABASE_ANON_KEY` (di dashboard baru bisa bernama
  publishable key). Buat juga `.env.example` berisi nama variabel tanpa nilai.
- Kunci `service_role` atau secret key **tidak dipakai sama sekali**.

### C2.2 Database: `supabase/migrations/001_awal.sql`
Agent menulis file ini, peserta menjalankannya sendiri di SQL Editor.
Agent tidak menjalankan apa pun ke database.

**`products`**

| Kolom | Tipe | Aturan |
|-------|------|--------|
| `id` | uuid | primary key, `default gen_random_uuid()` |
| `user_id` | uuid | wajib, `default auth.uid()`, references `auth.users` on delete cascade |
| `nama` | text | wajib |
| `kategori` | text | wajib |
| `harga` | integer | wajib |
| `hpp` | integer | boleh kosong (null = belum dihitung) |
| `stok` | integer | wajib, default 0 |
| `ilustrasi` | text | wajib, salah satu dari 10 jenis `MenuArt` |
| `dibuat_pada` | timestamptz | `default now()` |

**`transactions`**

| Kolom | Tipe | Aturan |
|-------|------|--------|
| `id` | uuid | primary key |
| `user_id` | uuid | sama seperti di `products` |
| `nomor` | integer | wajib, urut per toko mulai 1 |
| `jenis` | text | "Makan di sini" atau "Bawa pulang" |
| `nama_pembeli` | text | boleh kosong |
| `total` | integer | wajib |
| `total_hpp` | integer | wajib |
| `uang_diterima` | integer | wajib |
| `dibuat_pada` | timestamptz | `default now()` |

Unik: (`user_id`, `nomor`).

**`transaction_items`**

| Kolom | Tipe | Aturan |
|-------|------|--------|
| `id` | uuid | primary key |
| `user_id` | uuid | sama seperti di `products` |
| `transaction_id` | uuid | references `transactions` on delete cascade |
| `product_id` | uuid | references `products` **on delete set null** |
| `nama` | text | disalin dari menu saat transaksi |
| `harga` | integer | disalin dari menu saat transaksi |
| `hpp` | integer | disalin dari menu saat transaksi, 0 jika menu belum punya HPP |
| `jumlah` | integer | wajib |

`nama`, `harga`, dan `hpp` disalin supaya laporan masa lalu tidak berubah
saat menu diubah atau dihapus.

**Hak akses Data API:** project Supabase baru tidak otomatis membuka tabel ke
API. Tulis `grant select, insert, update, delete` untuk ketiga tabel ke role
`authenticated`. Jangan memberi grant ke role `anon`.

**RLS:** aktif di ketiga tabel. Untuk setiap tabel, satu policy per aksi
(select, insert, update, delete) untuk role `authenticated` dengan aturan
`user_id = auth.uid()`.

**Fungsi `simpan_transaksi(p_jenis text, p_nama_pembeli text, p_uang_diterima integer, p_items jsonb)`**
- `p_items` berisi `[{ "product_id": "...", "jumlah": 2 }, ...]`.
- `security invoker` (RLS tetap berlaku), bahasa `plpgsql`, satu transaksi
  database: berhasil semua atau batal semua.
- Langkah:
  1. Tolak jika belum login, `p_items` kosong, atau ada jumlah ≤ 0.
  2. Ambil nama, harga, hpp, dan stok setiap menu dari `products`
     (dikunci dengan `for update`). Harga **tidak** diambil dari aplikasi.
  3. Tolak jika stok kurang, dengan pesan `Stok {nama} tinggal {stok}.`
  4. Hitung total dan total_hpp. Tolak jika `p_uang_diterima` < total.
  5. Nomor = nomor terbesar milik toko ini + 1.
  6. Simpan baris `transactions`, simpan semua `transaction_items`, kurangi
     stok setiap menu.
  7. Kembalikan `id` dan `nomor`.
- `grant execute` hanya untuk `authenticated`.

### C2.3 Login: `/masuk` (DESIGN.md 9.1)
- Login email dan kata sandi lewat Supabase Auth. User dibuat oleh pemilik
  di dashboard Supabase (Authentication, Users, Add user, Auto Confirm User).
- **Tanpa fitur daftar akun** di kelas. Tautan "Daftar" di gambar acuan
  diabaikan, kecuali saat eksplorasi C2.8.
- Kata sandi salah: pesan "Email atau kata sandi salah." di bawah form.
- Semua halaman selain `/masuk` hanya bisa dibuka setelah login. Belum login
  diarahkan ke `/masuk`. Sudah login dan membuka `/masuk` diarahkan ke `/kasir`.
- Header: keterangan di bawah nama `PEMILIK` diganti email akun yang login,
  lalu tombol "Keluar" (ikon `LogOut`) mengakhiri sesi dan kembali ke `/masuk`.

### C2.4 Produk: `/produk` (DESIGN.md 9.4, 6.12, 6.13)
- Judul "Produk" dan jumlah menu, tombol "Tambah menu" di kanan.
- Chip kategori untuk menyaring tabel.
- Tabel kolom: Menu (ilustrasi, nama, kategori), Harga jual, HPP ("-" jika
  kosong), Margin (`marginPersen()`, badge peringatan jika `marginRendah()`,
  "-" jika HPP kosong), Stok (badge peringatan jika ≤ 5), Aksi (tombol garis "Ubah").
- Hanya menu milik akun yang login.
- **Form Tambah menu dan Ubah menu** (DESIGN.md 6.12): panel putih yang
  terbuka di atas tabel, bukan pop-up. Isian: nama, kategori (dengan saran
  kategori yang sudah ada), harga jual, HPP (boleh kosong), stok, dan
  ilustrasi yang dipilih dari 10 `MenuArt`. Tombol "Simpan menu" dan "Batal".
  Validasi: nama dan kategori wajib, harga dan stok wajib angka ≥ 0, HPP
  kosong atau angka ≥ 0. Pesan error di bawah isian (DESIGN.md 6.4).
- **Daftar kosong** (DESIGN.md 6.13): pesan "Belum ada menu di tokomu.",
  teks bantu, tombol "Isi dengan menu contoh" dan "Tambah menu". Tombol
  "Isi dengan menu contoh" memasukkan seluruh `MENU` dari
  `lib/data-contoh.ts` ke `products` milik akun yang login dalam satu kali
  simpan. Tampilan kosong hanya muncul saat akun belum punya menu sama sekali.

### C2.5 Kasir tersambung
- Kasir membaca menu dari `products`, bukan dari `lib/data-contoh.ts`.
- Jika belum ada menu: pesan "Belum ada menu di tokomu." dan tautan ke `/produk`.
- Nomor di struk = nomor terbesar milik toko + 1.
- "Simpan transaksi" memanggil `simpan_transaksi` dengan jenis pesanan,
  nama pembeli, uang diterima, dan daftar item. Selama menyimpan, tombol
  nonaktif bertuliskan "Menyimpan".
- Berhasil: pesan "Transaksi #065 tersimpan." (nomor dari database), struk
  dikosongkan, menu dimuat ulang supaya stok terbaru tampil.
- Gagal: pesan error dari database ditampilkan di atas tombol dengan
  `text-merah`, struk tidak dikosongkan.

### C2.6 Deploy
Tambahkan dua environment variable di Vercel (Settings, Environment
Variables), lalu deploy ulang.

### C2.7 PR: hapus menu
Di form Ubah menu: tombol garis "Hapus menu". Klik pertama mengganti tombol
menjadi konfirmasi "Ya, hapus menu ini" (merah) dan "Batal". Tanpa pop-up.
Transaksi lama tetap utuh karena `product_id` menjadi kosong dan
`transaction_items` menyimpan nama serta harganya sendiri.

### C2.8 Eksplorasi (tidak wajib): `/daftar`
Tautan "Belum punya akun? Daftar gratis" di `/masuk` membuka `/daftar`.
Pendaftaran memakai Supabase Auth, desain mengikuti DESIGN.md 9.1.
Perlu mengatur konfirmasi email di Supabase.

### C2.9 Di luar cakupan Camp 2
Daftar akun (kecuali eksplorasi), lupa kata sandi, profil toko, karyawan,
riwayat transaksi, laporan, HPP dari resep.

### C2.10 Kriteria selesai Camp 2
- [ ] RLS aktif di `products`, `transactions`, `transaction_items`.
- [ ] Belum login, membuka `/kasir`: diarahkan ke `/masuk`.
- [ ] Login Toko A, Produk kosong, klik "Isi dengan menu contoh": 10 menu muncul.
- [ ] Tambah menu baru lewat form, lalu jual menu itu di Kasir.
- [ ] Pesan "Transaksi #001 tersimpan." muncul, stok menu itu berkurang di
      Produk, dan baris baru ada di Table Editor `transactions`.
- [ ] Refresh: menu dan transaksi tetap ada.
- [ ] Login Toko B: Produk kosong dengan tombol "Isi dengan menu contoh",
      tidak ada menu Toko A.
- [ ] Versi online di Vercel bisa login.
- [ ] `npm run build` berhasil, checklist DESIGN.md bagian 12 lolos.

Checkpoint: `camp2-mulai`, `camp2-database`, `camp2-login`, `camp2-produk`,
`camp2-kasir`, `camp2-selesai`.

---

## Camp 3: HPP, laporan, dan keamanan

**Tujuan:** setiap menu punya resep dan HPP yang dihitung, pemilik melihat
laba kotor harian, dan aplikasi lolos cek keamanan.

### C3.1 Database: `supabase/migrations/002_resep.sql`
- Tambah kolom `resep` (jsonb, boleh kosong) di `products`. Jangan mengubah
  tabel lain. RLS tidak perlu diubah.
- Bentuk isi `resep` = tipe `Resep` di `lib/hitung.ts`:
  `{ porsi, margin, bahan: [{ nama, harga_beli, jumlah_beli, satuan_beli, dipakai, satuan_pakai }], tenaga_kerja, biaya_lain }`.
- Kolom `hpp` tetap dipakai dan diisi dari hasil hitung, supaya Kasir dan
  Laporan tidak menghitung ulang.

### C3.2 Hitung HPP: `/produk/[id]/hpp` (DESIGN.md 9.5)
- Panel putih (form) dan panel hijau (rincian).
- Form: porsi per produksi, target margin (%, bawaan 50), daftar bahan
  (tambah dan hapus; satuan gram, kg, ml, liter, pcs), tenaga kerja, biaya lain.
- Jika menu sudah punya `resep`, form terisi dari resep itu. Jika belum,
  mulai dari `RESEP_KOSONG` dengan satu baris bahan kosong.
- Rincian memakai `biayaBahan()`, `totalProduksi()`, `hppPerPorsi()`,
  `hargaJualDisarankan()`, `labaPerPorsi()`. Satuan tidak cocok (misalnya kg
  dengan ml): pesan "Satuan beli dan pakai harus sejenis." di bawah baris
  bahan, bukan angka salah.
- "Simpan HPP ke menu" menyimpan `resep` dan `hpp` (dibulatkan ke rupiah
  terdekat) ke menu itu, lalu kembali ke `/produk`. **Harga jual tidak ikut
  berubah**: harga jual tetap diputuskan pemilik di form Ubah menu.

### C3.3 Produk ikut tahu HPP (DESIGN.md 9.4)
- Banner mustard di atas tabel jika ada menu tanpa HPP:
  "{n} menu belum punya HPP. Hitung dulu supaya labanya bisa dilihat di Laporan."
- Kolom Aksi: tombol garis "Ubah", lalu tombol "Hitung HPP" (mustard) jika
  HPP kosong atau "Ubah HPP" (garis) jika sudah ada.
- Form Ubah menu: jika harga jual lebih kecil dari HPP, tampilkan peringatan
  "Harga jual di bawah HPP, setiap penjualan merugi." di bawah isian harga.
  Tetap boleh disimpan.

### C3.4 Laporan: `/laporan` (DESIGN.md 9.6, 6.11)
- Pilihan rentang: "Hari ini" (bawaan), "7 hari", "30 hari".
- **Batas hari dihitung dalam zona Asia/Jakarta (UTC+7)**, bukan UTC.
  "Hari ini" = mulai pukul 00.00 WIB hari ini. "7 hari" = hari ini dan 6 hari
  sebelumnya.
- Panel hijau: Omzet − HPP terjual = Laba kotor. Omzet = jumlah `total`,
  HPP terjual = jumlah `total_hpp`, laba memakai `labaKotor()`. Satu kalimat
  kecil di bawahnya: "Belum dikurangi sewa, gaji, dan biaya tetap lain."
- Grafik batang omzet **7 hari terakhir** (selalu 7 hari, tidak ikut pilihan
  rentang), dibuat dengan `div` sesuai DESIGN.md 6.11. Hari tanpa transaksi = Rp0.
- Laba per menu dalam rentang: dari `transaction_items`, laba = (harga − hpp)
  × jumlah, dikelompokkan per nama menu, 5 teratas.
- Transaksi terakhir dalam rentang (5 terbaru): nomor, jam (`jam()`), jenis,
  total, laba sebagai badge sukses.
- Tanpa transaksi: angka Rp0 dan pesan "Belum ada transaksi di rentang ini."

### C3.5 Keamanan
- `supabase/migrations/003_validasi.sql`: constraint `check` agar `harga`,
  `stok`, `hpp`, `total`, `total_hpp`, `uang_diterima` ≥ 0 dan `jumlah` > 0.
- Semua form menolak angka minus (C2.4).
- Jalankan skill `cek-keamanan` (`.agents/skills/cek-keamanan/SKILL.md`).
  Perbaiki semua temuan PERLU DIPERBAIKI sampai hasilnya AMAN semua.

### C3.6 Header
Navigasi menjadi Kasir, Produk, Laporan.

### C3.7 Di luar cakupan Camp 3
Laba bersih (sewa, gaji tetap), ekspor laporan, grafik selain 6.11, bahan
yang dipakai bersama antar menu, stok bahan.

### C3.8 Kriteria selesai Camp 3
- [ ] Resep Es Kopi Susu Gula Aren sesuai contoh di bawah: biaya bahan
      Rp45.000, Rp60.000, Rp20.000, Rp20.000, Rp20.000; HPP per porsi
      **Rp10.000**; harga disarankan **Rp20.000**.
- [ ] Ubah harga gula aren cair jadi Rp48.000: HPP per porsi **Rp10.200**.
- [ ] Transaksi yang tercatat sebelum HPP diubah tetap memakai HPP lama di Laporan.
- [ ] Omzet dan HPP terjual "Hari ini" sama dengan jumlah manual di Table Editor.
- [ ] Transaksi pukul 06.00 WIB masuk ke "Hari ini", bukan ke kemarin.
- [ ] Simpan menu dengan harga −5000 ditolak di form dan di database.
- [ ] Skill `cek-keamanan`: kelima poin AMAN.
- [ ] Login Toko B: Laporan Rp0 dan tidak ada transaksi Toko A.
- [ ] `npm run build` berhasil, checklist DESIGN.md bagian 12 lolos, online di Vercel.

Contoh resep (20 porsi, margin 50%, tenaga kerja Rp30.000, gas dan listrik Rp5.000):

| Bahan | Beli | Dipakai |
|-------|------|---------|
| Kopi bubuk | Rp150.000 per 1 kg | 300 gram |
| Susu UHT | Rp20.000 per 1 liter | 3 liter |
| Gula aren cair | Rp40.000 per 1 liter | 500 ml |
| Es batu | Rp5.000 per 1 pcs | 4 pcs |
| Cup dan sedotan | Rp50.000 per 50 pcs | 20 pcs |

Checkpoint: `camp3-mulai`, `camp3-hpp`, `camp3-laporan`, `camp3-aman`,
`camp3-selesai`.
