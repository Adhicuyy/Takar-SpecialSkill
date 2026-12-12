# AGENTS.md: aturan kerja agent di project Takar

## Project
Takar: aplikasi kasir (POS) dan hitung HPP untuk warung kopi dan usaha makanan kecil.
Apa yang dibangun ada di `PRD.md`, dibagi per camp. Seperti apa tampilannya ada di `DESIGN.md`.
Kerjakan hanya bagian camp yang disebut di prompt.

## Stack (jangan diganti)
- Next.js 16 App Router + TypeScript
- Tailwind CSS v4, token di `app/globals.css`
- Font Outfit lewat `next/font/google`
- Ikon `lucide-react`
- Mulai Camp 2: Supabase lewat `@supabase/supabase-js` dan `@supabase/ssr`.
  Pengecekan sesi di `proxy.ts` (nama baru `middleware.ts` di Next.js 16).
- Deploy ke Vercel

## Perintah
- `npm run dev`: jalankan di http://localhost:3000
- `npm run build`: wajib berhasil sebelum menyatakan tugas selesai
- `npm run lint`

## Struktur folder
- `app/`: halaman
- `components/ui/`: komponen tampilan (DESIGN.md bagian 6)
- `components/ilustrasi/`: logo dan ilustrasi. SUDAH JADI, jangan diubah
- `lib/hitung.ts`: semua rumus. SUDAH JADI, jangan diubah rumusnya
- `lib/format.ts`: `rupiah()`, `tanggalPanjang()`, `jam()`. SUDAH JADI
- `lib/data-contoh.ts`: toko dan menu contoh. Isinya boleh diganti peserta
- `lib/supabase/`: klien Supabase (dibuat di Camp 2)
- `supabase/migrations/`: file SQL bernomor (`001_awal.sql`, `002_resep.sql`, ...)
- `.agents/skills/`: skill agent (`cek-keamanan`)
- `docs/screens/`: gambar acuan setiap layar

## Aturan wajib
1. Sebelum membuat atau mengubah tampilan, baca `DESIGN.md` dan buka gambar
   acuan layar itu di `docs/screens/`.
2. Pakai hanya class token dari DESIGN.md (`bg-hijau`, `rounded-kartu`, dst).
   Jangan menulis warna hex di className.
3. Jangan memasang library baru tanpa bertanya, kecuali yang tertulis di
   Stack. Tidak memakai shadcn/ui, library komponen, atau library grafik.
4. Jangan membuat ilustrasi, emoji, atau gambar baru. Pakai `MenuArt`,
   `KategoriArt`, dan `LogoMark`.
5. Rumus tidak boleh ditulis di dalam komponen. Selalu panggil fungsi di
   `lib/hitung.ts`. Kalau butuh rumus yang belum ada, tanyakan dulu.
6. Semua teks UI Bahasa Indonesia. Angka uang selalu lewat `rupiah()`.
7. Kerjakan satu layar atau satu fitur per tugas. Jangan mengubah file di
   luar tugas yang diminta.
8. Kalau PRD dan DESIGN.md bertentangan atau ada yang tidak jelas, tanyakan.
9. Setelah selesai: jalankan `npm run build`, buka halaman di browser,
   bandingkan dengan gambar acuan, lalu jalankan checklist DESIGN.md bagian 12.

## Aturan Supabase (mulai Camp 2)
- RLS wajib aktif di setiap tabel. Setiap tabel punya kolom `user_id`.
- Setiap tabel baru diberi `grant select, insert, update, delete ... to authenticated`
  di file migration-nya. Tidak ada grant ke `anon`.
- Kunci `service_role` atau secret key **tidak dipakai sama sekali** di
  project ini. Aplikasi hanya memakai URL dan anon (publishable) key.
- Kunci disimpan di `.env.local`. File `.env*` ada di `.gitignore`, kecuali
  `.env.example` yang berisi nama variabel tanpa nilai.
- Perubahan database selalu ditulis sebagai file baru di `supabase/migrations/`
  dengan nomor berikutnya. Jangan mengubah file migration yang sudah dijalankan.
- **Agent tidak menjalankan SQL ke database.** Pemilik project yang menjalankan
  file migration di SQL Editor Supabase.
- Harga dan HPP transaksi diambil dari database oleh fungsi `simpan_transaksi`,
  bukan dikirim dari aplikasi.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
