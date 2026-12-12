---
name: cek-keamanan
description: Periksa celah keamanan aplikasi Takar (kunci rahasia, RLS Supabase, halaman tanpa login, validasi input). Pakai saat diminta cek keamanan, sebelum deploy, atau sebelum push ke produksi.
---

# Cek keamanan Takar

Tugasmu memeriksa, **bukan memperbaiki**. Jangan mengubah file apa pun
sebelum pemilik project memintanya.

## Langkah

Periksa lima poin berikut secara berurutan. Untuk setiap poin, jalankan
perintah atau baca file yang disebut, lalu catat buktinya.

### 1. Kunci rahasia tidak ikut ke Git
- `.gitignore` memuat `.env*` (dengan pengecualian `!.env.example` boleh).
- `git ls-files | grep -i env` hanya menampilkan `.env.example`.
- `git log --all --oneline -- .env .env.local` kosong. Kalau tidak kosong,
  kunci pernah ter-commit walaupun sekarang sudah dihapus.
- `.env.example` tidak berisi nilai kunci asli.

### 2. Tidak ada kunci service_role atau secret key di kode
- Cari `service_role`, `SERVICE_ROLE`, `sb_secret_`, dan `SUPABASE_SECRET`
  di folder `app/`, `components/`, `lib/`, dan file di root project.
- Variabel `NEXT_PUBLIC_` hanya boleh berisi URL dan anon (publishable) key.

### 3. RLS aktif di semua tabel
- Baca semua file di `supabase/migrations/`.
- Setiap `create table` harus diikuti `alter table ... enable row level security`.
- Setiap tabel punya policy select, insert, update, dan delete dengan aturan
  `user_id = auth.uid()`.
- Grant tabel hanya untuk role `authenticated`, tidak ada grant ke `anon`.
- Fungsi `simpan_transaksi` memakai `security invoker` (bukan `security definer`)
  dan hanya bisa dijalankan role `authenticated`.
- Ingatkan pemilik untuk mencocokkan dengan dashboard Supabase (Table Editor):
  file migration yang belum dijalankan tidak berarti apa-apa.

### 4. Semua halaman selain /masuk memeriksa login
- Baca `proxy.ts` (atau `middleware.ts`). Pastikan pengguna yang belum login
  diarahkan ke `/masuk` untuk semua halaman selain `/masuk` dan aset statis.
- Pastikan pengambilan data di halaman memakai sesi pengguna, bukan
  mengambil semua baris tanpa filter.

### 5. Input angka tidak boleh minus
- Form menu menolak harga, HPP, dan stok minus.
- Form HPP menolak porsi, harga beli, jumlah, dan biaya minus.
- Ada constraint `check` di database untuk `harga`, `stok`, `hpp`, `total`,
  `total_hpp`, `uang_diterima` (≥ 0) dan `jumlah` (> 0).

## Format laporan

Tulis tabel dengan satu baris per poin:

| No | Poin | Hasil | Bukti | Yang perlu diperbaiki |
|----|------|-------|-------|-----------------------|

- **Hasil** hanya boleh `AMAN` atau `PERLU DIPERBAIKI`.
- **Bukti** menyebut file dan barisnya, atau perintah dan hasilnya.
- **Yang perlu diperbaiki** ditulis dalam bahasa sederhana, satu kalimat.

Akhiri dengan satu kalimat ringkasan, misalnya "3 dari 5 poin aman." Jangan
menawarkan perbaikan otomatis. Tunggu pemilik project memilih poin mana
yang diperbaiki lebih dulu.

Kalau ada kunci yang pernah ter-commit (poin 1), tulis paling atas:
"Ganti kunci di dashboard Supabase dulu, baru bersihkan repo. Menghapus file
tidak menghapus riwayat commit."
