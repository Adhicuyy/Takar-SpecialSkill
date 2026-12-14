-- Migrasi Camp 3: menambah kolom resep (jsonb, boleh kosong) di tabel products.
-- Sumber: PRD.md bagian C3.1. Tabel lain dan RLS tidak diubah.

alter table public.products
  add column if not exists resep jsonb;
